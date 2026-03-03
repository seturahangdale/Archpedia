using Dapper;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Services.Implementations;

public class SiteSettingsService : ISiteSettingsService
{
    private readonly IDbConnectionFactory _dbConnectionFactory;
    private readonly ILogger<SiteSettingsService> _logger;

    public SiteSettingsService(IDbConnectionFactory dbConnectionFactory, ILogger<SiteSettingsService> logger)
    {
        _dbConnectionFactory = dbConnectionFactory;
        _logger = logger;
    }

    public async Task<SiteSettingsDto> GetSettingsAsync()
    {
        const string sql = "SELECT SiteName, SiteLogo, ContactEmail, ContactPhone, Address, FacebookUrl, InstagramUrl, TwitterUrl, LinkedinUrl, MetaTitle, MetaDescription, FooterText, FeaturedProjectsLimit, HomeCategoriesLimit FROM SiteSettings WHERE Id = 'global'";
        using var connection = _dbConnectionFactory.CreateConnection();
        var settings = await connection.QueryFirstOrDefaultAsync<SiteSettingsDto>(sql);
        
        return settings ?? new SiteSettingsDto();
    }

    public async Task<bool> UpdateSettingsAsync(SiteSettingsDto settings)
    {
        const string sql = @"
            UPDATE SiteSettings SET 
                SiteName = @SiteName, 
                SiteLogo = @SiteLogo, 
                ContactEmail = @ContactEmail, 
                ContactPhone = @ContactPhone, 
                Address = @Address, 
                FacebookUrl = @FacebookUrl, 
                InstagramUrl = @InstagramUrl, 
                TwitterUrl = @TwitterUrl, 
                LinkedinUrl = @LinkedinUrl, 
                MetaTitle = @MetaTitle, 
                MetaDescription = @MetaDescription, 
                FooterText = @FooterText,
                FeaturedProjectsLimit = @FeaturedProjectsLimit,
                HomeCategoriesLimit = @HomeCategoriesLimit,
                UpdatedAt = GETUTCDATE() 
            WHERE Id = 'global'";

        using var connection = _dbConnectionFactory.CreateConnection();
        var rows = await connection.ExecuteAsync(sql, settings);
        
        if (rows > 0)
        {
            _logger.LogInformation("Global site settings updated successfully");
            return true;
        }
        
        return false;
    }
}
