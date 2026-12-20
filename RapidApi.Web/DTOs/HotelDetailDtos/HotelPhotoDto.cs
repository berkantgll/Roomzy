using System.Text.Json.Serialization;

namespace RapidApi.Web.DTOs.HotelDetailDtos
{
    public class HotelPhotoDto
    {
        [JsonPropertyName("photo_id")]
        public long PhotoId { get; set; }

        [JsonPropertyName("url_original")]
        public string OriginalUrl { get; set; } = string.Empty;

        [JsonPropertyName("url_max300")]
        public string Max300Url { get; set; } = string.Empty;

        [JsonPropertyName("url_square60")]
        public string Square60Url { get; set; } = string.Empty;

        [JsonPropertyName("url_640x200")]
        public string LargeUrl { get; set; } = string.Empty;
    }
}