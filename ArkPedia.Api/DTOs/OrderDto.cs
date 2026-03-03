namespace ArkPedia.Api.DTOs;

/// <summary>
/// DTO for creating an order (user submission)
/// </summary>
public class OrderCreateDto
{
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string PackId { get; set; } = string.Empty;
    public string? Notes { get; set; }
}

/// <summary>
/// Full order DTO (includes ID, timestamps, status)
/// </summary>
public class OrderDto
{
    public string Id { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string PackId { get; set; } = string.Empty;
    public string PackName { get; set; } = string.Empty;
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public string Status { get; set; } = "Pending";
}
