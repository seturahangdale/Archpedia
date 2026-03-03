using ArkPedia.Api.DTOs;

namespace ArkPedia.Api.Services.Interfaces;

/// <summary>
/// Service interface for pricing operations
/// </summary>
public interface IPricingService
{
    Task<List<PricingPlanDto>> GetAllPlansAsync();
    Task<PricingPlanDto?> GetPlanByIdAsync(string id);
    Task<PricingPlanDto?> UpdatePlanAsync(string id, PricingPlanUpdateDto update);
}
