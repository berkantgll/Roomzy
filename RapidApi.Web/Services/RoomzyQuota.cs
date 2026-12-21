using System;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace RapidApi.Web.Services;

// One process, one persistent writable directory. Count actual outgoing attempts,
// including failures. Local rolling window, independent of the provider's billing cycle.
public sealed class RoomzyQuota
{
    private readonly object _gate = new();
    private readonly IConfiguration _config;
    private readonly ILogger<RoomzyQuota> _logger;
    private readonly string _folder;
    private DateTimeOffset _pause;
    private bool _storageError;
    public sealed record Ledger(long[] Calls, long RetryUtc);

    public RoomzyQuota(IConfiguration config, ILogger<RoomzyQuota> logger)
    {
        _config = config;
        _logger = logger;
        var local = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
        _folder = config["BookingSettings:QuotaDirectory"] ??
            (string.IsNullOrWhiteSpace(local) ? "" : Path.Combine(local, "Roomzy"));
    }

    public bool Demo => !Check(false);
    public bool Reserve() => Check(true);

    private bool Check(bool spend)
    {
        lock (_gate)
        {
            var now = DateTimeOffset.UtcNow;
            if (!bool.TryParse(_config["BookingSettings:UseDemoMode"], out var manual)
                || manual || _storageError || now < _pause
                || !int.TryParse(_config["BookingSettings:MonthlyRequestLimit"], out var limit)
                || limit <= 0) return false;
            try
            {
                if (!Path.IsPathFullyQualified(_folder)) throw new IOException("Kalıcı dizin ayarlanmalı.");
                Directory.CreateDirectory(_folder);
                var path = Path.Combine(_folder, "requests-v1.json");
                Ledger state;
                try
                {
                    state = JsonSerializer.Deserialize<Ledger>(File.ReadAllText(path))
                        ?? throw new InvalidDataException();
                }
                catch (FileNotFoundException) { state = new Ledger(Array.Empty<long>(), 0); }
                if (state.Calls is null) throw new InvalidDataException();
                var calls = state.Calls.Where(t => t > now.AddDays(-31).ToUnixTimeSeconds()).ToArray();
                if (state.RetryUtc > now.ToUnixTimeSeconds() || calls.Length >= limit) return false;
                if (spend)
                    Write(path, new Ledger(calls.Append(now.ToUnixTimeSeconds()).ToArray(), 0));
                return true;
            }
            catch (Exception ex) { Disable(ex); return false; }
        }
    }

    private static void Write(string path, Ledger data)
    {
        var tmp = path + ".tmp";
        File.WriteAllText(tmp, JsonSerializer.Serialize(data));
        File.Move(tmp, path, true);
    }

    private void Disable(Exception ex)
    {
        _storageError = true;
        _logger.LogError(ex,"Roomzy kota kaydı kullanılamıyor. Demo modu açıldı.");
    }

    public void Pause(DateTimeOffset until)
    {
        lock (_gate)
        {
            if (until <= _pause) return;
            _pause = until;
            try
            {
                var path = Path.Combine(_folder, "requests-v1.json");
                var state = JsonSerializer.Deserialize<Ledger>(File.ReadAllText(path))
                    ?? throw new InvalidDataException();
                Write(path, state with { RetryUtc = until.ToUnixTimeSeconds() });
            }
            catch (Exception ex) { Disable(ex); }
        }
    }

    public static void Register(IServiceCollection services)
    {
        services.AddSingleton<RoomzyQuota>();
        services.AddTransient<QuotaHandler>();
        services.AddHttpClient("BookingApi").AddHttpMessageHandler<QuotaHandler>();
    }
}

public sealed class QuotaHandler(RoomzyQuota quota) : DelegatingHandler
{
    protected override async Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request, CancellationToken token)
    {
        token.ThrowIfCancellationRequested();
        if (!quota.Reserve())
            return new HttpResponseMessage(HttpStatusCode.TooManyRequests) { RequestMessage = request };

        var response = await base.SendAsync(request, token);
        if (response.StatusCode == HttpStatusCode.TooManyRequests)
        {
            var now = DateTimeOffset.UtcNow;
            var retry = response.Headers.RetryAfter;
            var until = retry?.Date ?? now.Add(retry?.Delta ?? TimeSpan.FromHours(1));
            quota.Pause(until > now ? until : now.AddMinutes(1));
        }
        return response;
    }
}
