using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Controllers;

/// <summary>
/// Upload API - File upload endpoints
/// </summary>
[ApiController]
[Route("api/upload")]
[Authorize(Roles = "Admin")] // Only admins can upload files
public class UploadController : ControllerBase
{
    private readonly IFileUploadService _fileUploadService;
    private readonly ILogger<UploadController> _logger;

    public UploadController(IFileUploadService fileUploadService, ILogger<UploadController> logger)
    {
        _fileUploadService = fileUploadService;
        _logger = logger;
    }

    /// <summary>
    /// Upload project image
    /// </summary>
    [HttpPost("project")]
    [ProducesResponseType(typeof(ApiResponse<string>), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> UploadProjectImage([FromForm] IFormFile file)
    {
        _logger.LogInformation("Uploading project image: {FileName}", file?.FileName);

        var result = await _fileUploadService.UploadImageAsync(file, "projects");

        if (!result.IsSuccess)
        {
            return BadRequest(new ErrorResponse
            {
                StatusCode = 400,
                Message = result.ErrorMessage ?? "File upload failed"
            });
        }

        return Ok(new ApiResponse<string>
        {
            Success = true,
            Message = "Image uploaded successfully",
            Data = result.Data // Returns relative path: /uploads/projects/xyz.jpg
        });
    }

    /// <summary>
    /// Upload category banner image
    /// </summary>
    [HttpPost("category")]
    [ProducesResponseType(typeof(ApiResponse<string>), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> UploadCategoryImage([FromForm] IFormFile file)
    {
        _logger.LogInformation("Uploading category image: {FileName}", file?.FileName);

        var result = await _fileUploadService.UploadImageAsync(file, "categories");

        if (!result.IsSuccess)
        {
            return BadRequest(new ErrorResponse
            {
                StatusCode = 400,
                Message = result.ErrorMessage ?? "File upload failed"
            });
        }

        return Ok(new ApiResponse<string>
        {
            Success = true,
            Message = "Category image uploaded successfully",
            Data = result.Data // Returns relative path: /uploads/categories/xyz.jpg
        });
    }

    /// <summary>
    /// Upload pricing image
    /// </summary>
    [HttpPost("pricing")]
    [ProducesResponseType(typeof(ApiResponse<string>), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> UploadPricingImage([FromForm] IFormFile file)
    {
        _logger.LogInformation("Uploading pricing image: {FileName}", file?.FileName);

        var result = await _fileUploadService.UploadImageAsync(file, "pricing");

        if (!result.IsSuccess)
        {
            return BadRequest(new ErrorResponse
            {
                StatusCode = 400,
                Message = result.ErrorMessage ?? "File upload failed"
            });
        }

        return Ok(new ApiResponse<string>
        {
            Success = true,
            Message = "Image uploaded successfully",
            Data = result.Data // Returns relative path: /uploads/pricing/xyz.jpg
        });
    }

    /// <summary>
    /// Upload hero background image
    /// </summary>
    [HttpPost("hero")]
    [ProducesResponseType(typeof(ApiResponse<string>), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> UploadHeroImage([FromForm] IFormFile file)
    {
        _logger.LogInformation("Uploading hero image: {FileName}", file?.FileName);

        var result = await _fileUploadService.UploadImageAsync(file, "hero");

        if (!result.IsSuccess)
        {
            return BadRequest(new ErrorResponse
            {
                StatusCode = 400,
                Message = result.ErrorMessage ?? "File upload failed"
            });
        }

        return Ok(new ApiResponse<string>
        {
            Success = true,
            Message = "Hero image uploaded successfully",
            Data = result.Data // Returns relative path: /uploads/hero/xyz.jpg
        });
    }

    /// <summary>
    /// Upload project file (max, dwg, pdf, large image)
    /// </summary>
    [HttpPost("file")]
    [DisableRequestSizeLimit]
    [RequestFormLimits(ValueLengthLimit = int.MaxValue, MultipartBodyLengthLimit = 2147483648L)] // 2GB
    [ProducesResponseType(typeof(ApiResponse<string>), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> UploadProjectFile([FromForm] IFormFile file)
    {
        _logger.LogInformation("Uploading project file: {FileName}", file?.FileName);

        // Allowed extensions (you can add more if needed)
        string[] allowedExtensions = { ".jpg", ".jpeg", ".png", ".webp", ".max", ".dwg", ".dxf", ".pdf", ".zip", ".rar" };

        var result = await _fileUploadService.UploadGenericFileAsync(file, "projects", allowedExtensions, 2147483648L);

        if (!result.IsSuccess)
        {
            return BadRequest(new ErrorResponse
            {
                StatusCode = 400,
                Message = result.ErrorMessage ?? "File upload failed"
            });
        }

        return Ok(new ApiResponse<string>
        {
            Success = true,
            Message = "File uploaded successfully",
            Data = result.Data // Returns relative path: /uploads/projects/xyz.max
        });
    }
}
