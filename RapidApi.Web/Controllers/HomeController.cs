using Microsoft.AspNetCore.Mvc;
using RapidApi.Web.Models;
using RapidApi.Web.Services.Interfaces;
using System.Diagnostics;

namespace RapidApi.Web.Controllers
{
    public class HomeController : Controller
    {
        private readonly IBookingService _bookingService;

        public HomeController(IBookingService bookingService)
        {
            _bookingService = bookingService;
        }

        public IActionResult Index()
        {
            return View();
        }

        [HttpGet]
        public async Task<IActionResult> SearchLocations(string query)
        {
            if (string.IsNullOrWhiteSpace(query) ||
                query.Trim().Length < 3)
            {
                return Json(Array.Empty<object>());
            }

            try
            {
                var locations = await _bookingService
                    .SearchLocationsAsync(query);

                return Json(locations);
            }
            catch (HttpRequestException)
            {
                return StatusCode(502, new
                {
                    message = "Konum servisine ulaşılamadı."
                });
            }
            catch (TaskCanceledException)
            {
                return StatusCode(504, new
                {
                    message = "İstek zaman aşımına uğradı."
                });
            }
            catch (InvalidOperationException)
            {
                return StatusCode(502, new
                {
                    message = "Konum bilgileri alınamadı."
                });
            }
        }

        public IActionResult Privacy()
        {
            return View();
        }

        [ResponseCache(
            Duration = 0,
            Location = ResponseCacheLocation.None,
            NoStore = true)]
        public IActionResult Error()
        {
            return View(new ErrorViewModel
            {
                RequestId = Activity.Current?.Id
                            ?? HttpContext.TraceIdentifier
            });
        }
    }
}