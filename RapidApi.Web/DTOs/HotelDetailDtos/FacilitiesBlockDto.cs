using System.Text.Json.Serialization;

namespace RapidApi.Web.DTOs.HotelDetailDtos
{
    public class FacilitiesBlockDto
    {
        [JsonPropertyName("facilities")]
        public List<HotelFacilityDto> Facilities { get; set; }
            = new();
    }
}