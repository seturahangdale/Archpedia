namespace ArkPedia.Api.DTOs;

/// <summary>
/// Pricing plan DTO matching frontend PricingPlan interface
/// Supports 3-tier model: Basic, Professional, Enterprise
/// </summary>
public class PricingPlanDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Designs { get; set; }
    public string Description { get; set; } = string.Empty;
    public List<string> Features { get; set; } = new();
    public bool Popular { get; set; }
    public string CtaLabel { get; set; } = "Place Order";
}

/// <summary>
/// DTO for updating pricing plans (admin)
/// </summary>
public class PricingPlanUpdateDto
{
    public decimal? Price { get; set; }
    public int? Designs { get; set; }
    public string? Description { get; set; }
    public List<string>? Features { get; set; }
    public bool? Popular { get; set; }
    public string? CtaLabel { get; set; }
}
