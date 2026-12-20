using Microsoft.AspNetCore.Mvc;
using RapidApi.Web.Services.Interfaces;
using RapidApi.Web.ViewModels;
using System.Text.Json;

namespace RapidApi.Web.Controllers
{
    public class HotelController : Controller
    {
        private readonly IBookingService _bookingService;

        public HotelController(IBookingService bookingService)
        {
            _bookingService = bookingService;
        }

        [HttpGet]
        public async Task<IActionResult> HotelList(
            HotelSearchViewModel model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var hotels = await _bookingService
                    .SearchHotelsAsync(model);

                return Json(hotels);
            }
            catch (HttpRequestException)
            {
                return StatusCode(502, new
                {
                    message = "Otel servisine ulaşılamadı."
                });
            }
            catch (TaskCanceledException)
            {
                return StatusCode(504, new
                {
                    message = "İstek zaman aşımına uğradı."
                });
            }
            catch (JsonException)
            {
                return StatusCode(502, new
                {
                    message = "Otel verileri dönüştürülemedi."
                });
            }
            catch (InvalidOperationException)
            {
                return StatusCode(502, new
                {
                    message = "Otel bilgileri alınamadı."
                });
            }
        }

        [HttpGet]
        public async Task<IActionResult> HotelDetail(
            HotelDetailViewModel model)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            try
            {
                var hotel = await _bookingService
                    .GetHotelDetailAsync(model);

                return Json(hotel);
            }
            catch (HttpRequestException)
            {
                return StatusCode(502, new
                {
                    message = "Otel detay servisine ulaşılamadı."
                });
            }
            catch (TaskCanceledException)
            {
                return StatusCode(504, new
                {
                    message = "İstek zaman aşımına uğradı."
                });
            }
            catch (JsonException ex)
            {
                return StatusCode(502, new
                {
                    message = "Otel detay verileri dönüştürülemedi.",
                    path = ex.Path,
                    line = ex.LineNumber,
                    position = ex.BytePositionInLine
                });
            }
            catch (InvalidOperationException)
            {
                return StatusCode(502, new
                {
                    message = "Otel detayları alınamadı."
                });
            }
        }
    }
}