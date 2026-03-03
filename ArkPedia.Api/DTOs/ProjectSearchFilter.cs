namespace ArkPedia.Api.DTOs;

public class ProjectSearchFilter
{
    public string? Keyword { get; set; }
    public string? Category { get; set; }
    public string? Subcategory { get; set; }
    public string? PlotSize { get; set; }
    public int? Floors { get; set; }
    public string? Facing { get; set; }
    public string? Style { get; set; }
    public bool? IsFeatured { get; set; }
    public bool? IsTrending { get; set; }
    public bool? IsLoved { get; set; }
    public bool? IsInterior { get; set; }
    
    // Pagination (optional but good practice)
    public int Page { get; set; } = 1;
    public int PageSize { get; set; } = 20;
}
