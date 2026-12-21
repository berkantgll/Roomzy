using System;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using System.Globalization;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Hosting;
using System.Net.Http;

namespace RapidApi.Web.Services;

public sealed class RoomzyDemoMiddleware
{
    private readonly RequestDelegate _next;
    private readonly string _directory;

    public RoomzyDemoMiddleware(RequestDelegate next, IWebHostEnvironment environment)
    {
        _next = next;
        _directory = Path.Combine(environment.ContentRootPath, "DemoData");
    }

    private async Task<JsonNode> ReadAsync(string file, CancellationToken token)
    {
        await using var stream = File.OpenRead(Path.Combine(_directory, file));
        return await JsonNode.ParseAsync(stream, cancellationToken: token)
            ?? throw new InvalidDataException(file);
    }

    private static string Normalize(string value) =>
        value.Trim().Replace('İ','I').Replace('ı','i').ToLowerInvariant()
            .Replace('ğ','g').Replace('ü','u').Replace('ş','s').Replace('ç','c').Replace('ö','o')
            .Replace("cappadocia","kapadokya").Replace("maldives","maldivler");

    private static Task Error(HttpContext context, string message)
    {
        context.Response.StatusCode = 400;
        return context.Response.WriteAsJsonAsync(new { message });
    }

    public async Task InvokeAsync(HttpContext context, RoomzyQuota quota)
    {
        var request = context.Request;
        var route = $"{request.RouteValues["controller"]}/{request.RouteValues["action"]}".ToLowerInvariant();
        if (route != "home/searchlocations" && route != "hotel/hotellist" && route != "hotel/hoteldetail")
        {
            await _next(context);
            return;
        }

        var query = request.Query;
        var location = query["LocationId"].ToString();
        var id = query["HotelId"].ToString();
        if (!quota.Demo)
        {
            if (location.StartsWith("demo-", StringComparison.Ordinal) || (int.TryParse(id, out var key) && key is >= 98000010 and <= 98000062))
            {
                context.Response.Headers["X-Roomzy-Mode"] = "restart";
                await Error(context, "Demo sona erdi. Ana sayfadan yeniden konum seç.");
                return;
            }
            context.Response.OnStarting(() =>
            {
                if (context.Response.StatusCode >= 400 && quota.Demo)
                    context.Response.Headers["X-Roomzy-Mode"] = "restart";
                return Task.CompletedTask;
            });
            try { await _next(context); }
            catch (HttpRequestException ex) when (ex.StatusCode == System.Net.HttpStatusCode.TooManyRequests
                && quota.Demo && !context.Response.HasStarted)
            {
                context.Response.Headers["X-Roomzy-Mode"] = "restart";
                await Error(context, "Demo moduna geçildi.");
            }
            return;
        }

        context.Response.Headers["Cache-Control"] = "no-store";
        context.Response.Headers["X-Roomzy-Mode"] = "demo";
        var token = context.RequestAborted;
        if (route == "home/searchlocations")
        {
            var term = Normalize(query["query"].ToString());
            var locations = (await ReadAsync("locations.json", token)).AsArray();
            var matches = locations.Where(item => term.Length >= 2 &&
                Normalize(item!["label"]!.ToString()).Contains(term)).ToArray();
            await context.Response.WriteAsJsonAsync(matches, token);
            return;
        }

        if (!location.StartsWith("demo-", StringComparison.Ordinal) && route == "hotel/hotellist"
            || route == "hotel/hoteldetail" && (!int.TryParse(id, out var demoId) || demoId < 98000010 || demoId > 98000062))
        {
            context.Response.Headers["X-Roomzy-Mode"] = "restart";
            await Error(context, "Demo için tekrar konum seç.");
            return;
        }
        var from = query["CheckinDate"].ToString();
        var to = query["CheckoutDate"].ToString();
        if (!DateOnly.TryParseExact(from, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var start)
            || !DateOnly.TryParseExact(to, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var end)
            || end <= start)
        {
            await Error(context, "Giriş ve çıkış tarihlerini kontrol et.");
            return;
        }
        var nights = end.DayNumber - start.DayNumber;
        if (query["adults"].ToString() != "2" || query["rooms"].ToString() != "1"
            || query.ContainsKey("ChildAges") || query["CurrencyCode"].ToString() != "TRY")
        {
            await Error(context, "Demo için 2 yetişkin, 1 oda, çocuk yok ve TRY seç.");
            return;
        }

        if (route == "hotel/hotellist")
        {
            var result = (await ReadAsync("hotels.json", token))[location];
            if (result is null)
            {
                await Error(context, "Demo için ana sayfadaki önerilerden bir şehir seç.");
                return;
            }
            var rows = result["data"]!.AsArray();
            foreach (var row in rows)
            {
                var price = row!["priceBreakdown"]!["grossPrice"]!;
                price["value"] = price["value"]!.GetValue<decimal>() / 2m * nights;
                row["checkinDate"] = from;
                row["checkoutDate"] = to;
            }
            var sorted = query["SortBy"].ToString() switch
            {
                "price" => rows.OrderBy(x => x!["priceBreakdown"]!["grossPrice"]!["value"]!.GetValue<decimal>()).ToArray(),
                "bayesian_review_score" => rows.OrderByDescending(x => x!["reviewScore"]!.GetValue<double>()).ToArray(),
                "class_descending" => rows.OrderByDescending(x => x!["propertyClass"]!.GetValue<int>()).ToArray(),
                _ => rows.ToArray()
            };
            await context.Response.WriteAsJsonAsync(new { data = sorted, meta = result["meta"], status = true }, token);
            return;
        }

        var hotel = (await ReadAsync("hotelDetails.json", token))[id];
        if (hotel is null)
        {
            await Error(context, "Bu tesis örnek verilerde yok. Ana sayfadan yeni bir demo araması yap.");
            return;
        }
        hotel["arrival_date"] = from;
        hotel["departure_date"] = to;
        var prices = hotel["composite_price_breakdown"]!;
        var total = prices["gross_amount_per_night"]!["value"]!.GetValue<decimal>() * nights;
        prices["gross_amount"]!["value"] = total;
        prices["all_inclusive_amount"]!["value"] = total;
        foreach (var offer in hotel["block"]!.AsArray())
            offer!["product_price_breakdown"]!["gross_amount"]!["value"] = total;
        await context.Response.WriteAsJsonAsync(hotel, token);
    }
}
