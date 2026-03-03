using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Controllers;

/// <summary>
/// Pricing API - Public endpoints
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class PricingController : ControllerBase
{
    private readonly IPricingService _pricingService;
    private readonly ILogger<PricingController> _logger;

    public PricingController(IPricingService pricingService, ILogger<PricingController> logger)
    {
        _pricingService = pricingService;
        _logger = logger;
    }

    /// <summary>
    /// Get all pricing plans (Basic, Professional, Enterprise)
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(List<PricingPlanDto>), 200)]
    public async Task<IActionResult> GetAllPlans()
    {
        _logger.LogInformation("Fetching all pricing plans");
        var plans = await _pricingService.GetAllPlansAsync();
        return Ok(plans);
    }

    /// <summary>
    /// Get pricing plan by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(PricingPlanDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetPlanById(string id)
    {
        _logger.LogInformation("Fetching pricing plan: {PlanId}", id);
        var plan = await _pricingService.GetPlanByIdAsync(id);
        
        if (plan == null)
        {
            return NotFound(new { message = $"Pricing plan '{id}' not found" });
        }
        
        return Ok(plan);
    }
}
