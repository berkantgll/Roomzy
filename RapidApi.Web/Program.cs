using Microsoft.Extensions.Options;
using RapidApi.Web.Options;
using RapidApi.Web.Services.Implementations;
using RapidApi.Web.Services.Interfaces;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllersWithViews();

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

var app = builder.Build();

if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Home/Error");
    app.UseHsts();
}

app.UseHttpsRedirection();

app.UseRouting();

app.UseAuthorization();

app.MapStaticAssets();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}")
    .WithStaticAssets();

app.Run();