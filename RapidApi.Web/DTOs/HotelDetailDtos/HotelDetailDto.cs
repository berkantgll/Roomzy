using System.Text.Json.Serialization;

namespace RapidApi.Web.DTOs.HotelDetailDtos
{
    public class HotelDetailDto
    {
        [JsonPropertyName("hotel_id")]
        public int HotelId { get; set; }

        [JsonPropertyName("hotel_name")]
        public string HotelName { get; set; } = string.Empty;

        [JsonPropertyName("address")]
        public string Address { get; set; } = string.Empty;

        [JsonPropertyName("hotel_address_line")]
        public string HotelAddressLine { get; set; } = string.Empty;

        [JsonPropertyName("city")]
        public string City { get; set; } = string.Empty;

        [JsonPropertyName("country_trans")]
        public string Country { get; set; } = string.Empty;

        [JsonPropertyName("latitude")]
        public double Latitude { get; set; }

        [JsonPropertyName("longitude")]
        public double Longitude { get; set; }

        [JsonPropertyName("review_nr")]
        public int ReviewCount { get; set; }

        [JsonPropertyName("available_rooms")]
        public int AvailableRooms { get; set; }

        [JsonPropertyName("arrival_date")]
        public string ArrivalDate { get; set; } = string.Empty;

        [JsonPropertyName("departure_date")]
        public string DepartureDate { get; set; } = string.Empty;

        [JsonPropertyName("hotel_include_breakfast")]
        public int? HotelIncludeBreakfast { get; set; }

        [JsonPropertyName("rooms")]
        public Dictionary<string, HotelRoomDto> Rooms { get; set; }
            = new();

        [JsonPropertyName("block")]
        public List<RoomBlockDto> Blocks { get; set; } = new();

        [JsonPropertyName("facilities_block")]
        public FacilitiesBlockDto? FacilitiesBlock { get; set; }

        [JsonPropertyName("composite_price_breakdown")]
        public HotelDetailPriceDto? PriceBreakdown { get; set; }

        [JsonPropertyName("soldout")]
        public int? SoldOut { get; set; }
    }
}