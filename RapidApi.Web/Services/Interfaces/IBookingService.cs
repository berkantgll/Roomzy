using RapidApi.Web.DTOs.HotelDetailDtos;
using RapidApi.Web.DTOs.HotelDtos;
using RapidApi.Web.DTOs.LocationDtos;
using RapidApi.Web.ViewModels;

namespace RapidApi.Web.Services.Interfaces
{
    public interface IBookingService
    {
        Task<List<LocationDto>> SearchLocationsAsync(
            string query);

        Task<HotelResponseDto> SearchHotelsAsync(
            HotelSearchViewModel model);

        Task<HotelDetailDto> GetHotelDetailAsync(
            HotelDetailViewModel model);
    }
}