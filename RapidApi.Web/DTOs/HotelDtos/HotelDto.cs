namespace RapidApi.Web.DTOs.HotelDtos
{
    public class HotelDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public double? ReviewScore { get; set; }

        public int ReviewCount { get; set; }

        public string ReviewScoreWord { get; set; } = string.Empty;

        public int PropertyClass { get; set; }

        public string WishlistName { get; set; } = string.Empty;

        public string CountryCode { get; set; } = string.Empty;

        public double Latitude { get; set; }

        public double Longitude { get; set; }

        public List<string> PhotoUrls { get; set; } = new();

        public PriceBreakdownDto? PriceBreakdown { get; set; }

        public string CheckinDate { get; set; } = string.Empty;

        public string CheckoutDate { get; set; } = string.Empty;

        public bool? IsPreferred { get; set; }
    }
}