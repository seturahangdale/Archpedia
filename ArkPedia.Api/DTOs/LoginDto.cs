namespace ArkPedia.Api.DTOs;

/// <summary>
/// DTO for login response with JWT token
/// </summary>
public class LoginResponseDto
{
    public string Token { get; set; } = string.Empty;
    public int ExpiresIn { get; set; } // in seconds
}
