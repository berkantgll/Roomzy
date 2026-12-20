namespace RapidApi.Web.DTOs.HotelDtos
{
    public class HotelMetaDto
    {
        public int CurrentPage { get; set; }

        public int Limit { get; set; }

        public int TotalRecords { get; set; }

        public int TotalPage { get; set; }
    }
}