using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;
using Microsoft.AspNetCore.RateLimiting;

namespace ArkPedia.Api.Controllers;

/// <summary>
/// Authentication API - Login endpoint
/// </summary>
[ApiController]
[Route("api/auth")]
[EnableRateLimiting("auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;
    private readonly ILogger<AuthController> _logger;

    public AuthController(IAuthService authService, ILogger<AuthController> logger)
    {
        _authService = authService;
        _logger = logger;
    }

    /// <summary>
    /// Admin login endpoint
    /// </summary>
    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<IActionResult> Login([FromBody] LoginDto loginDto)
    {
        _logger.LogInformation("Login attempt for: {Input}", loginDto.UsernameOrEmail);

        var result = await _authService.LoginAsync(loginDto);

        if (result == null)
        {
            return Unauthorized(new ErrorResponse
            {
                StatusCode = 401,
                Message = "Invalid credentials"
            });
        }

        return Ok(new ApiResponse<AuthResponseDto>
        {
            Success = true,
            Message = "Login successful",
            Data = result
        });
    }

    /// <summary>
    /// Update admin account (Username, Email, Password)
    /// </summary>
    [HttpPost("update-account")]
    [Authorize] // Requires valid JWT
    public async Task<IActionResult> UpdateAccount([FromBody] UpdateAccountDto updateDto)
    {
        _logger.LogInformation("Account update request for: {Username}", updateDto.CurrentUsername);

        // Security check: only the logged-in user can update their own account
        // (In a multi-admin system, we'd check claims here)
        
        var success = await _authService.UpdateAccountAsync(updateDto);

        if (!success)
        {
            return BadRequest(new ErrorResponse
            {
                StatusCode = 400,
                Message = "Update failed. Verify current password and username."
            });
        }

        return Ok(new ApiResponse<string>
        {
            Success = true,
            Message = "Account updated successfully. Please log in again.",
            Data = "Session invalidated"
        });
    }

    /// <summary>
    /// Update password with old password verification
    /// </summary>
    [HttpPost("reset-password")]
    [AllowAnonymous] // Publicly accessible for self-service reset
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordDto resetPasswordDto)
    {
        _logger.LogInformation("Password update attempt for: {Input}", resetPasswordDto.UsernameOrEmail);

        var success = await _authService.ResetPasswordAsync(resetPasswordDto);

        if (!success)
        {
            return BadRequest(new ErrorResponse
            {
                StatusCode = 400,
                Message = "Invalid old password or user not found"
            });
        }

        return Ok(new ApiResponse<string>
        {
            Success = true,
            Message = "Password updated successfully",
            Data = "Your account security has been updated."
        });
    }
}
