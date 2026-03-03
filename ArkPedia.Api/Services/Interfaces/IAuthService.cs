using ArkPedia.Api.DTOs;

namespace ArkPedia.Api.Services.Interfaces;

/// <summary>
/// Service interface for authentication operations
/// </summary>
public interface IAuthService
{
    Task<AuthResponseDto?> LoginAsync(LoginDto loginDto);
    Task<bool> UpdateAccountAsync(UpdateAccountDto updateDto);
    Task<bool> ResetPasswordAsync(ResetPasswordDto resetPasswordDto);
    string GenerateJwtToken(string username, string role);
}
