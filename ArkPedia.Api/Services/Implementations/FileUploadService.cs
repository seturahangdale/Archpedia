using Amazon;
using Amazon.S3;
using Amazon.S3.Transfer;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Services.Implementations;

/// <summary>
/// File upload service - handles image file uploads to AWS S3
/// </summary>
public class FileUploadService : IFileUploadService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<FileUploadService> _logger;
    private readonly string _bucketName;
    private readonly string _rootFolder;
    private readonly IAmazonS3 _s3Client;

    private const long MaxFileSize = 10 * 1024 * 1024; // 10MB
    private static readonly string[] AllowedMimeTypes = { "image/jpeg", "image/png", "image/webp" };
    private static readonly string[] AllowedExtensions = { ".jpg", ".jpeg", ".png", ".webp" };

    public FileUploadService(IConfiguration configuration, ILogger<FileUploadService> logger)
    {
        _configuration = configuration;
        _logger = logger;

        var awsSettings = _configuration.GetSection("AWS");
        _bucketName = awsSettings["BucketName"] ?? throw new InvalidOperationException("AWS BucketName not configured");
        _rootFolder = awsSettings["RootFolder"] ?? "IndianArchpedia";
        
        var accessKey = awsSettings["AccessKey"];
        var secretKey = awsSettings["SecretKey"];
        var region = RegionEndpoint.GetBySystemName(awsSettings["Region"] ?? "ap-south-1");

        _s3Client = new AmazonS3Client(accessKey, secretKey, region);
    }

    public async Task<ServiceResult<string>> UploadImageAsync(IFormFile file, string entityName)
    {
        try
        {
            if (file == null || file.Length == 0)
            {
                return ServiceResult<string>.Failure("No file provided");
            }

            if (file.Length > MaxFileSize)
            {
                return ServiceResult<string>.Failure($"File size exceeds maximum limit of {MaxFileSize / 1024 / 1024}MB");
            }

            if (!AllowedMimeTypes.Contains(file.ContentType.ToLower()))
            {
                return ServiceResult<string>.Failure($"Invalid file type. Allowed types: {string.Join(", ", AllowedMimeTypes)}");
            }

            var extension = Path.GetExtension(file.FileName).ToLower();
            if (!AllowedExtensions.Contains(extension))
            {
                return ServiceResult<string>.Failure($"Invalid file extension. Allowed extensions: {string.Join(", ", AllowedExtensions)}");
            }

            var uniqueFileName = $"{Guid.NewGuid()}{extension}";
            var s3Path = $"{_rootFolder}/{entityName}/{uniqueFileName}";

            _logger.LogInformation("Attempting to upload to S3: Bucket={Bucket}, Path={Path}", _bucketName, s3Path);
            Console.WriteLine($"[S3 UPLOAD] Attempting: {_bucketName}/{s3Path}");

            using var fileTransferUtility = new TransferUtility(_s3Client);
            await fileTransferUtility.UploadAsync(file.OpenReadStream(), _bucketName, s3Path);

            _logger.LogInformation("File uploaded to S3 successfully: {S3Path}", s3Path);
            Console.WriteLine($"[S3 UPLOAD] Success: {s3Path}");
            
            return ServiceResult<string>.Success(s3Path);
        }
        catch (AmazonS3Exception e)
        {
            _logger.LogError(e, "S3 Specific Error: {Message}", e.Message);
            Console.WriteLine($"[S3 ERROR] AmazonS3Exception: {e.Message} (Code: {e.ErrorCode})");
            return ServiceResult<string>.Failure($"S3 Error: {e.Message} ({e.ErrorCode})");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "General Error uploading file to S3");
            Console.WriteLine($"[S3 ERROR] Exception: {ex.Message}");
            return ServiceResult<string>.Failure($"File upload failed: {ex.Message}");
        }
    }

    public async Task<ServiceResult<string>> UploadGenericFileAsync(IFormFile file, string entityName, string[]? allowedExtensions = null, long? maxSizeBytes = null)
    {
        try
        {
            if (file == null || file.Length == 0)
            {
                return ServiceResult<string>.Failure("No file provided");
            }

            var sizeLimit = maxSizeBytes ?? (1024L * 1024L * 1024L); // default 1GB
            if (file.Length > sizeLimit)
            {
                return ServiceResult<string>.Failure($"File size exceeds limit of {sizeLimit / 1024 / 1024}MB");
            }

            var extension = Path.GetExtension(file.FileName).ToLower();
            if (allowedExtensions != null && allowedExtensions.Length > 0 && !allowedExtensions.Contains(extension))
            {
                return ServiceResult<string>.Failure($"Invalid file extension. Allowed: {string.Join(", ", allowedExtensions)}");
            }

            var uniqueFileName = $"{Guid.NewGuid()}{extension}";
            var s3Path = $"{_rootFolder}/{entityName}/{uniqueFileName}";

            using var fileTransferUtility = new TransferUtility(_s3Client);
            await fileTransferUtility.UploadAsync(file.OpenReadStream(), _bucketName, s3Path);

            _logger.LogInformation("Generic file uploaded to S3 successfully: {S3Path}", s3Path);
            
            return ServiceResult<string>.Success(s3Path);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error uploading generic file to S3 for entity: {EntityName}", entityName);
            return ServiceResult<string>.Failure($"File upload failed: {ex.Message}");
        }
    }

    public async Task<ServiceResult<bool>> DeleteImageAsync(string imagePath)
    {
        try
        {
            if (string.IsNullOrWhiteSpace(imagePath))
            {
                return ServiceResult<bool>.Success(true);
            }

            // In S3, the path is the key
            await _s3Client.DeleteObjectAsync(_bucketName, imagePath);
            _logger.LogInformation("Deleted S3 object: {S3Path}", imagePath);

            return ServiceResult<bool>.Success(true);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error deleting S3 object: {S3Path}", imagePath);
            return ServiceResult<bool>.Failure($"Deletion failed: {ex.Message}");
        }
    }
}
