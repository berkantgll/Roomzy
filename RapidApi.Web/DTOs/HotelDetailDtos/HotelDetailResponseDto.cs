namespace RapidApi.Web.DTOs.HotelDetailDtos
{
    public class HotelDetailResponseDto
    {
        public HotelDetailDto? Data { get; set; }

        public bool Status { get; set; }

        public string Message { get; set; } = string.Empty;
    }
}