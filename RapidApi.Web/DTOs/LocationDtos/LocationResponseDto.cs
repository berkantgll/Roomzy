using System.Text.Json.Serialization;

namespace RapidApi.Web.DTOs.LocationDtos
{
    public class LocationResponseDto
    {
        [JsonPropertyName("data")]
        public List<LocationDto> Data { get; set; } = new();

        [JsonPropertyName("status")]
        public bool Status { get; set; }

        [JsonPropertyName("message")]
        public string Message { get; set; } = string.Empty;
    }
}