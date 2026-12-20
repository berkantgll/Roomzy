using System.ComponentModel.DataAnnotations;

namespace RapidApi.Web.ViewModels
{
    public class HotelSearchViewModel : IValidatableObject
    {
        [Required(ErrorMessage = "Lütfen bir konum seçiniz.")]
        public string LocationId { get; set; } = string.Empty;

        public string Destination { get; set; } = string.Empty;

        [DataType(DataType.Date)]
        public DateTime CheckinDate { get; set; }
            = DateTime.Today.AddDays(1);

        [DataType(DataType.Date)]
        public DateTime CheckoutDate { get; set; }
            = DateTime.Today.AddDays(3);

        [Range(1, 30)]
        public int Adults { get; set; } = 2;

        [Range(1, 30)]
        public int Rooms { get; set; } = 1;

        public List<int> ChildAges { get; set; } = new();

        public string CurrencyCode { get; set; } = "TRY";

        public string SortBy { get; set; } = "popularity";

        [Range(1, int.MaxValue)]
        public int Page { get; set; } = 1;

        public IEnumerable<ValidationResult> Validate(
            ValidationContext validationContext)
        {
            if (CheckinDate.Date < DateTime.Today)
            {
                yield return new ValidationResult(
                    "Giriş tarihi geçmiş bir tarih olamaz.",
                    new[] { nameof(CheckinDate) });
            }

            if (CheckoutDate.Date <= CheckinDate.Date)
            {
                yield return new ValidationResult(
                    "Çıkış tarihi giriş tarihinden sonra olmalıdır.",
                    new[] { nameof(CheckoutDate) });
            }

            if (ChildAges.Count > 10 ||
                ChildAges.Any(age => age < 0 || age > 17))
            {
                yield return new ValidationResult(
                    "Çocuk yaşları 0 ile 17 arasında olmalıdır.",
                    new[] { nameof(ChildAges) });
            }
        }
    }
}