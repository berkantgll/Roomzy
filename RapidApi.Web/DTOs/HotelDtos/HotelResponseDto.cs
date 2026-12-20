namespace RapidApi.Web.DTOs.HotelDtos
{
    public class HotelResponseDto
    {
        public List<HotelDto> Data { get; set; } = new();

        public HotelMetaDto Meta { get; set; } = new();

        public bool Status { get; set; }

        public string Message { get; set; } = string.Empty;
    }
}