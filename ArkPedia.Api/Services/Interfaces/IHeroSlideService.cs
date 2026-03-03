using ArkPedia.Api.DTOs;

namespace ArkPedia.Api.Services.Interfaces;

public interface IHeroSlideService
{
    Task<IEnumerable<HeroSlideDto>> GetActiveSlidesAsync();
    Task<IEnumerable<HeroSlideDto>> GetAllSlidesAsync();
    Task<HeroSlideDto?> GetSlideByIdAsync(string id);
    Task<HeroSlideDto> CreateSlideAsync(CreateHeroSlideDto dto);
    Task<bool> UpdateSlideAsync(string id, CreateHeroSlideDto dto);
    Task<bool> DeleteSlideAsync(string id);
    Task<bool> ToggleSlideStatusAsync(string id);
}
