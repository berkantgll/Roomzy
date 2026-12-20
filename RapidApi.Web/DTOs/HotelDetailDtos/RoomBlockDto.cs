using System.Text.Json.Serialization;

namespace RapidApi.Web.DTOs.HotelDetailDtos
{
    public class RoomBlockDto
    {
        [JsonPropertyName("room_id")]
        [JsonNumberHandling(JsonNumberHandling.AllowReadingFromString)]
        public long RoomId { get; set; }

        [JsonPropertyName("block_id")]
        public string BlockId { get; set; } = string.Empty;

        [JsonPropertyName("room_name")]
        public string RoomName { get; set; } = string.Empty;

        [JsonPropertyName("name")]
        public string Name { get; set; } = string.Empty;

        [JsonPropertyName("max_occupancy")]
        [JsonNumberHandling(JsonNumberHandling.AllowReadingFromString)]
        public int? MaxOccupancy { get; set; }

        [JsonPropertyName("room_surface_in_m2")]
        public double? RoomSize { get; set; }

        [JsonPropertyName("breakfast_included")]
        public int? BreakfastIncluded { get; set; }

        [JsonPropertyName("refundable")]
        public int? Refundable { get; set; }

        [JsonPropertyName("refundable_until")]
        public string? RefundableUntil { get; set; }

        [JsonPropertyName("mealplan")]
        public string MealPlan { get; set; } = string.Empty;

        [JsonPropertyName("product_price_breakdown")]
        public HotelDetailPriceDto? PriceBreakdown { get; set; }
    }
}