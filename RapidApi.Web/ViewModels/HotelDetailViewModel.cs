using System.ComponentModel.DataAnnotations;

namespace RapidApi.Web.ViewModels
{
    public class HotelDetailViewModel : IValidatableObject
    {
        [Range(1, int.MaxValue)]
        public int HotelId { get; set; }

        public DateTime CheckinDate { get; set; }
            = DateTime.Today.AddDays(1);

        public DateTime CheckoutDate { get; set; }
            = DateTime.Today.AddDays(3);

        [Range(1, 30)]
        public int Adults { get; set; } = 2;

        [Range(1, 30)]
        public int Rooms { get; set; } = 1;

        public List<int> ChildAges { get; set; } = new();

        public string CurrencyCode { get; set; } = "TRY";

        public IEnumerable<ValidationResult> Validate(
            ValidationContext validationContext)
        {
            if (CheckinDate.Date < DateTime.Today)
            {
                yield return new ValidationResult(
                    "Giriş tarihi geçmiş olamaz.",
                    new[] { nameof(CheckinDate) });
            }

            if (CheckoutDate.Date <= CheckinDate.Date)
            {
                yield return new ValidationResult(
                    "Çıkış tarihi giriş tarihinden sonra olmalıdır.",
                    new[] { nameof(CheckoutDate) });
            }

            if (ChildAges.Count > 10 ||
                ChildAges.Any(x => x < 0 || x > 17))
            {
                yield return new ValidationResult(
                    "Geçersiz çocuk yaşı.",
                    new[] { nameof(ChildAges) });
            }
        }
    }
}