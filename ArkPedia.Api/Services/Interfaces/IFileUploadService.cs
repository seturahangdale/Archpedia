using ArkPedia.Api.DTOs.Common;

namespace ArkPedia.Api.Services.Interfaces;

/// <summary>
/// Service interface for file upload operations
/// </summary>
public interface IFileUploadService
{
    /// <summary>
    /// Upload an image file and return the relative path
    /// </summary>
    /// <param name="file">Image file to upload</param>
    /// <param name="entityName">Entity name (e.g., "projects", "pricing") for folder organization</param>
    /// <returns>Relative path to uploaded image (e.g., "/uploads/projects/abc123.jpg")</returns>
    Task<ServiceResult<string>> UploadImageAsync(IFormFile file, string entityName);
    /// <summary>
    /// Upload a generic file (e.g. max, dwg, pdf) and return the relative path
    /// </summary>
    /// <param name="file">File to upload</param>
    /// <param name="entityName">Entity name for folder organization</param>
    /// <param name="allowedExtensions">Optional array of allowed extensions, e.g. .max, .dwg</param>
    /// <param name="maxSizeBytes">Max file size in bytes</param>
    /// <returns>Relative path to uploaded file</returns>
    Task<ServiceResult<string>> UploadGenericFileAsync(IFormFile file, string entityName, string[]? allowedExtensions = null, long? maxSizeBytes = null);
    
    /// <summary>
    /// Delete an uploaded image file
    /// </summary>
    /// <param name="imagePath">Relative path to image</param>
    /// <returns>Success or failure result</returns>
    Task<ServiceResult<bool>> DeleteImageAsync(string imagePath);
}
