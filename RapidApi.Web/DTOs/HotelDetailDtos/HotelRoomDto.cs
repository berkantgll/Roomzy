using System.Text.Json.Serialization;

namespace RapidApi.Web.DTOs.HotelDetailDtos
{
    public class HotelRoomDto
    {
        [JsonPropertyName("description")]
        public string Description { get; set; } = string.Empty;

        [JsonPropertyName("photos")]
        public List<HotelPhotoDto> Photos { get; set; } = new();

        [JsonPropertyName("facilities")]
        public List<HotelFacilityDto> Facilities { get; set; }
            = new();

        [JsonPropertyName("bed_configurations")]
        public List<BedConfigurationDto> BedConfigurations { get; set; }
            = new();

        [JsonPropertyName("private_bathroom_count")]
        public int? PrivateBathroomCount { get; set; }
    }
}