using RapidApi.Web.DTOs.HotelDtos;
using System.Text.Json.Serialization;

namespace RapidApi.Web.DTOs.HotelDetailDtos
{
    public class HotelDetailPriceDto
    {
        [JsonPropertyName("gross_amount")]
        public PriceDto? GrossAmount { get; set; }

        [JsonPropertyName("gross_amount_per_night")]
        public PriceDto? GrossAmountPerNight { get; set; }

        [JsonPropertyName("strikethrough_amount")]
        public PriceDto? StrikethroughAmount { get; set; }

        [JsonPropertyName("excluded_amount")]
        public PriceDto? ExcludedAmount { get; set; }

        [JsonPropertyName("included_taxes_and_charges_amount")]
        public PriceDto? IncludedTaxesAndCharges { get; set; }

        [JsonPropertyName("net_amount")]
        public PriceDto? NetAmount { get; set; }

        [JsonPropertyName("all_inclusive_amount")]
        public PriceDto? AllInclusiveAmount { get; set; }
    }
}