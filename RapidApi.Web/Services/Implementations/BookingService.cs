using Microsoft.AspNetCore.WebUtilities;
using RapidApi.Web.DTOs.HotelDtos;
using RapidApi.Web.DTOs.LocationDtos;
using RapidApi.Web.Services.Interfaces;
using RapidApi.Web.ViewModels;
using System.Globalization;
using System.Net.Http.Json;
using RapidApi.Web.DTOs.HotelDetailDtos;

namespace RapidApi.Web.Services.Implementations
{
    public class BookingService : IBookingService
    {
        private readonly HttpClient _httpClient;

        public BookingService(IHttpClientFactory httpClientFactory)
        {
            _httpClient = httpClientFactory.CreateClient("BookingApi");
        }

        public async Task<List<LocationDto>> SearchLocationsAsync(
            string query)
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                return new List<LocationDto>();
            }

            var encodedQuery = Uri.EscapeDataString(query.Trim());

            var url =
                $"stays/auto-complete?query={encodedQuery}&languageCode=en-us";

            var response = await _httpClient
                .GetFromJsonAsync<LocationResponseDto>(url);

            if (response == null || !response.Status)
            {
                throw new InvalidOperationException(
                    "Konum bilgileri alınamadı.");
            }

            return response.Data ?? new List<LocationDto>();
        }

        public async Task<HotelResponseDto> SearchHotelsAsync(
            HotelSearchViewModel model)
        {
            var parameters = new Dictionary<string, string?>
            {
                ["locationId"] = model.LocationId,

                ["checkinDate"] = model.CheckinDate
                    .ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),

                ["checkoutDate"] = model.CheckoutDate
                    .ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),

                ["adults"] = model.Adults.ToString(),

                ["rooms"] = model.Rooms.ToString(),

                ["page"] = model.Page.ToString(),

                ["sortBy"] = model.SortBy,

                ["currencyCode"] = model.CurrencyCode,

                ["languageCode"] = "en-us",

                ["units"] = "metric",

                ["temperature"] = "c"
            };

            if (model.ChildAges.Count > 0)
            {
                parameters["children"] =
                    string.Join(",", model.ChildAges);
            }

            var url = QueryHelpers.AddQueryString(
                "stays/search", parameters);

            var response = await _httpClient
                .GetFromJsonAsync<HotelResponseDto>(url);

            if (response == null || !response.Status)
            {
                throw new InvalidOperationException(
                    "Otel bilgileri alınamadı.");
            }

            return response;
        }
        public async Task<HotelDetailDto> GetHotelDetailAsync(
    HotelDetailViewModel model)
        {
            var parameters = new Dictionary<string, string?>
            {
                ["hotelId"] = model.HotelId.ToString(),

                ["checkinDate"] = model.CheckinDate
                    .ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),

                ["checkoutDate"] = model.CheckoutDate
                    .ToString("yyyy-MM-dd", CultureInfo.InvariantCulture),

                ["adults"] = model.Adults.ToString(),

                ["rooms"] = model.Rooms.ToString(),

                ["currencyCode"] = model.CurrencyCode,

                ["languageCode"] = "en-us",

                ["units"] = "metric"
            };

            if (model.ChildAges.Count > 0)
            {
                parameters["children"] =
                    string.Join(",", model.ChildAges);
            }

            var url = QueryHelpers.AddQueryString(
                "stays/detail", parameters);

            var response = await _httpClient
                .GetFromJsonAsync<HotelDetailResponseDto>(url);

            if (response == null ||
                !response.Status ||
                response.Data == null ||
                response.Data.HotelId != model.HotelId)
            {
                throw new InvalidOperationException(
                    "Otel detay bilgileri alınamadı.");
            }

            return response.Data;
        }
    }
}