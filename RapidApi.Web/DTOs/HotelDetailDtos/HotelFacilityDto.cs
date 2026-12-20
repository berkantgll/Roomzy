using System.Text.Json.Serialization;

namespace RapidApi.Web.DTOs.HotelDetailDtos
{
    public class HotelFacilityDto
    {
        [JsonPropertyName("name")]
        public string Name { get; set; } = string.Empty;

        [JsonPropertyName("icon")]
        public string Icon { get; set; } = string.Empty;
    }
}