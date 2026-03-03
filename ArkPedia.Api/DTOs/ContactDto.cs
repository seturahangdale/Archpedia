using System.ComponentModel.DataAnnotations;

namespace ArkPedia.Api.DTOs;

/// <summary>
/// DTO for creating a contact submission
/// </summary>
public class ContactCreateDto
{
    [Required(ErrorMessage = "Name is required")]
    public string Name { get; set; } = string.Empty;

    [Required(ErrorMessage = "Email is required")]
    [EmailAddress(ErrorMessage = "Invalid email format")]
    public string Email { get; set; } = string.Empty;

    [Required(ErrorMessage = "Phone number is required")]
    [Phone(ErrorMessage = "Invalid phone number")]
    public string Phone { get; set; } = string.Empty;

    public string Message { get; set; } = string.Empty;

    public string? PlotSize { get; set; }
    public string? Requirement { get; set; }
}

/// <summary>
/// Full contact DTO (includes ID and timestamp)
/// </summary>
public class ContactDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Message { get; set; } = string.Empty;
    public string? PlotSize { get; set; }
    public string? Requirement { get; set; }
    public string Status { get; set; } = "New";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
