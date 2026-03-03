using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Controllers.Admin;

/// <summary>
/// Admin Pricing API - Management endpoints
/// </summary>
[ApiController]
[Route("api/admin/pricing")]
[Authorize(Roles = "Admin")]
public class AdminPricingController : ControllerBase
{
    private readonly IPricingService _pricingService;
    private readonly ILogger<AdminPricingController> _logger;

    public AdminPricingController(IPricingService pricingService, ILogger<AdminPricingController> logger)
    {
        _pricingService = pricingService;
        _logger = logger;
    }

    /// <summary>
    /// Update pricing plan
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(typeof(ApiResponse<PricingPlanDto>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> UpdatePlan(string id, [FromBody] PricingPlanUpdateDto update)
    {
        _logger.LogInformation("Updating pricing plan: {PlanId}", id);
        
        var updated = await _pricingService.UpdatePlanAsync(id, update);
        
        if (updated == null)
        {
            return NotFound(new ErrorResponse
            {
                StatusCode = 404,
                Message = $"Pricing plan '{id}' not found"
            });
        }
        
        return Ok(new ApiResponse<PricingPlanDto>
        {
            Success = true,
            Message = "Pricing plan updated successfully",
            Data = updated
        });
    }
}
