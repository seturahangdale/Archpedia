using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Controllers.Admin;

/// <summary>
/// Admin API for managing global site settings
/// </summary>
[ApiController]
[Route("api/admin/settings")]
[Authorize(Roles = "Admin")]
public class AdminSettingsController : ControllerBase
{
    private readonly ISiteSettingsService _settingsService;
    private readonly ILogger<AdminSettingsController> _logger;

    public AdminSettingsController(ISiteSettingsService settingsService, ILogger<AdminSettingsController> logger)
    {
        _settingsService = settingsService;
        _logger = logger;
    }

    /// <summary>
    /// Update global site settings
    /// </summary>
    [HttpPut]
    [ProducesResponseType(typeof(ApiResponse<SiteSettingsDto>), 200)]
    [ProducesResponseType(typeof(ErrorResponse), 400)]
    public async Task<IActionResult> UpdateSettings([FromBody] SiteSettingsDto update)
    {
        _logger.LogInformation("Updating global site settings");
        
        var success = await _settingsService.UpdateSettingsAsync(update);
        
        if (!success)
        {
            return BadRequest(new ErrorResponse
            {
                StatusCode = 400,
                Message = "Failed to update site settings"
            });
        }
        
        var current = await _settingsService.GetSettingsAsync();
        
        return Ok(new ApiResponse<SiteSettingsDto>
        {
            Success = true,
            Message = "Site settings updated successfully",
            Data = current
        });
    }
}
