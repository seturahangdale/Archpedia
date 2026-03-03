using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Controllers;

/// <summary>
/// Public API for site settings
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class SettingsController : ControllerBase
{
    private readonly ISiteSettingsService _settingsService;
    private readonly ILogger<SettingsController> _logger;

    public SettingsController(ISiteSettingsService settingsService, ILogger<SettingsController> logger)
    {
        _settingsService = settingsService;
        _logger = logger;
    }

    /// <summary>
    /// Get global site settings
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(SiteSettingsDto), 200)]
    public async Task<IActionResult> GetSettings()
    {
        _logger.LogInformation("Fetching global site settings");
        var settings = await _settingsService.GetSettingsAsync();
        return Ok(settings);
    }
}
