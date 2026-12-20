using System.Text.Json.Serialization;

namespace RapidApi.Web.DTOs.HotelDetailDtos
{
    public class BedConfigurationDto
    {
        [JsonPropertyName("bed_types")]
        public List<BedTypeDto> BedTypes { get; set; } = new();
    }
}