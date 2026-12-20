namespace RapidApi.Web.DTOs.HotelDtos
{
    public class PriceBreakdownDto
    {
        public PriceDto? GrossPrice { get; set; }

        public PriceDto? StrikethroughPrice { get; set; }

        public PriceDto? ExcludedPrice { get; set; }
    }
}