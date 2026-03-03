namespace ArkPedia.Api.DTOs;

/// <summary>
/// DTO for global site settings (branding, contact, SEO)
/// </summary>
public class SiteSettingsDto
{
    public string SiteName { get; set; } = "ArkPedia";
    public string? SiteLogo { get; set; }
    public string? ContactEmail { get; set; }
    public string? ContactPhone { get; set; }
    public string? Address { get; set; }
    public string? FacebookUrl { get; set; }
    public string? InstagramUrl { get; set; }
    public string? TwitterUrl { get; set; }
    public string? LinkedinUrl { get; set; }
    public string? MetaTitle { get; set; }
    public string? MetaDescription { get; set; }
    public string? FooterText { get; set; }
    public int FeaturedProjectsLimit { get; set; } = 4;
    public int HomeCategoriesLimit { get; set; } = 4;
}
