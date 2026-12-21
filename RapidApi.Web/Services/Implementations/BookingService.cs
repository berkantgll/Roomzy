using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Caching.Memory;
using RapidApi.Web.DTOs.HotelDetailDtos;
using RapidApi.Web.DTOs.HotelDtos;
using RapidApi.Web.DTOs.LocationDtos;
using RapidApi.Web.Services.Interfaces;
using RapidApi.Web.ViewModels;
using System.Globalization;
using System.Net.Http.Json;

namespace RapidApi.Web.Services.Implementations
{
    public class BookingService : IBookingService
    {
        private readonly HttpClient _httpClient;
        private readonly IMemoryCache _memoryCache;

        public BookingService(
            IHttpClientFactory httpClientFactory,
            IMemoryCache memoryCache)
        {
            _httpClient = httpClientFactory.CreateClient("BookingApi");
            _memoryCache = memoryCache;
        }

        public async Task<List<LocationDto>> SearchLocationsAsync(
            string query)
        {
            if (string.IsNullOrWhiteSpace(query))
            {
                return new List<LocationDto>();
            }

            var cacheKey =
                $"locations:{query.Trim().ToLowerInvariant()}";

            if (_memoryCache.TryGetValue(
                cacheKey, out List<LocationDto>? cachedLocations)
                && cachedLocations != null)
            {
                return cachedLocations;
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

            var locations = response.Data ?? new List<LocationDto>();

            if (locations.Count > 0)
            {
                _memoryCache.Set(
                    cacheKey,
                    locations,
                    TimeSpan.FromHours(24));
            }

            return locations;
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

            var cacheKey = $"hotels:{url}";

            if (_memoryCache.TryGetValue(
                cacheKey, out HotelResponseDto? cachedHotels)
                && cachedHotels != null)
            {
                return cachedHotels;
            }

            var response = await _httpClient
                .GetFromJsonAsync<HotelResponseDto>(url);

            if (response == null || !response.Status)
            {
                throw new InvalidOperationException(
                    "Otel bilgileri alınamadı.");
            }

            if (response.Data != null && response.Data.Any())
            {
                _memoryCache.Set(
                    cacheKey,
                    response,
                    TimeSpan.FromMinutes(10));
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

            var cacheKey = $"hotel-detail:{url}";

            if (_memoryCache.TryGetValue(
                cacheKey, out HotelDetailDto? cachedDetail)
                && cachedDetail != null)
            {
                return cachedDetail;
            }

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

            _memoryCache.Set(
                cacheKey,
                response.Data,
                TimeSpan.FromMinutes(15));

            return response.Data;
        }
    }
}