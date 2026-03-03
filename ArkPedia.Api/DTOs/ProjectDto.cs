namespace ArkPedia.Api.DTOs;

/// <summary>
/// Project DTO matching frontend TypeScript Project interface
/// </summary>
public class ProjectDto
{
    public string Id { get; set; } = string.Empty;
    public string Title { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Subcategory { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? PlotSize { get; set; }
    public int? Floors { get; set; }
    public string? Facing { get; set; }
    public string? Style { get; set; }
    public ProjectImagesDto Images { get; set; } = new();
    /// <summary>
    /// Relative path to uploaded image (e.g., /uploads/projects/abc123.jpg)
    /// </summary>
    public string? ImagePath { get; set; }
    public string? CadFile { get; set; }
    public string? MaxFile { get; set; }
    public string? ElevationFile { get; set; }
    public string? SampleFile { get; set; }
    public bool IsFeatured { get; set; }
    public bool IsTrending { get; set; }
    public bool IsLoved { get; set; }
    public bool IsInterior { get; set; }
    public bool IsVisibleToUser { get; set; } = true;
    public string? Code { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

/// <summary>
/// Project images structure matching frontend
/// </summary>
public class ProjectImagesDto
{
    public string? Main { get; set; }
    public List<string>? FloorPlan { get; set; }
    public List<string>? Elevation3D { get; set; }
    public List<string>? FloorPlan3D { get; set; }
    public List<string>? Interior { get; set; }
    public List<string>? SiteView { get; set; }
}

/// <summary>
/// DTO for creating/updating projects
/// </summary>
public class ProjectCreateDto
{
    public string Title { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Subcategory { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string? PlotSize { get; set; }
    public int? Floors { get; set; }
    public string? Facing { get; set; }
    public string? Style { get; set; }
    public ProjectImagesDto Images { get; set; } = new();
    
    /// <summary>
    /// Relative path to uploaded image (set after uploading via /api/upload/project)
    /// </summary>
    public string? ImagePath { get; set; }
    
    public bool IsFeatured { get; set; }
    public bool IsTrending { get; set; }
    public bool IsLoved { get; set; }
    public bool IsInterior { get; set; }
    public bool IsVisibleToUser { get; set; } = true;
    public string? CadFile { get; set; }
    public string? MaxFile { get; set; }
    public string? ElevationFile { get; set; }
    public string? SampleFile { get; set; }
}
