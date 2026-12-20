namespace RapidApi.Web.DTOs.HotelDtos
{
    public class PriceDto
    {
        public decimal Value { get; set; }

        public string Currency { get; set; } = string.Empty;

        public string AmountRounded { get; set; } = string.Empty;
    }
}