using Microsoft.Extensions.Options;
using RapidApi.Web.Options;
using RapidApi.Web.Services.Implementations;
using RapidApi.Web.Services.Interfaces;
using System.Threading.RateLimiting;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();

builder.Services.AddMemoryCache();

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode =
        StatusCodes.Status429TooManyRequests;

    options.GlobalLimiter =
        PartitionedRateLimiter.Create<HttpContext, string>(context =>
        {
            var controller = context.Request
                .RouteValues["controller"]?.ToString()?.ToLowerInvariant();

            var action = context.Request
                .RouteValues["action"]?.ToString()?.ToLowerInvariant();

            var isBookingRequest =
                (controller == "home" && action == "searchlocations") ||
                (controller == "hotel" &&
                    (action == "hotellist" || action == "hoteldetail"));

            if (!isBookingRequest)
            {
                return RateLimitPartition.GetNoLimiter("unlimited");
            }

            var ipAddress = context.Connection
                .RemoteIpAddress?.ToString() ?? "unknown";

            return RateLimitPartition.GetFixedWindowLimiter(
                ipAddress,
                _ => new FixedWindowRateLimiterOptions
                {
                    PermitLimit = 10,
                    Window = TimeSpan.FromMinutes(1),
                    QueueLimit = 0,
                    AutoReplenishment = true
                });
        });
});

// RapidAPI Configuration
builder.Services.Configure<RapidApiOptions>(
    builder.Configuration.GetSection("RapidApi"));

// HttpClient
builder.Services.AddHttpClient("BookingApi", (serviceProvider, client) =>
{
    var options = serviceProvider
        .GetRequiredService<IOptions<RapidApiOptions>>()
        .Value;

    client.BaseAddress = new Uri(options.BaseUrl);

    client.DefaultRequestHeaders.Add(
        "X-RapidAPI-Key", options.ApiKey);

    client.DefaultRequestHeaders.Add(
        "X-RapidAPI-Host", options.Host);

    client.Timeout = TimeSpan.FromSeconds(30);
});

// Dependency Injection
builder.Services.AddScoped<IBookingService, BookingService>();

RapidApi.Web.Services.RoomzyQuota.Register(builder.Services);

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();

app.UseRouting();

app.UseRateLimiter();

app.UseAuthorization();

app.UseMiddleware<RapidApi.Web.Services.RoomzyDemoMiddleware>();

app.MapStaticAssets();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();

app.Run();