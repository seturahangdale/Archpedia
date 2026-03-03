using ArkPedia.Api.DTOs;

namespace ArkPedia.Api.Services.Interfaces;

public interface ISiteSettingsService
{
    Task<SiteSettingsDto> GetSettingsAsync();
    Task<bool> UpdateSettingsAsync(SiteSettingsDto settings);
}
