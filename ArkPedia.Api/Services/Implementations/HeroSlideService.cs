using ArkPedia.Api.DTOs;
using ArkPedia.Api.Services.Interfaces;
using Dapper;

namespace ArkPedia.Api.Services.Implementations;

public class HeroSlideService : IHeroSlideService
{
    private readonly IDbConnectionFactory _dbConnectionFactory;
    private readonly ILogger<HeroSlideService> _logger;

    public HeroSlideService(IDbConnectionFactory dbConnectionFactory, ILogger<HeroSlideService> logger)
    {
        _dbConnectionFactory = dbConnectionFactory;
        _logger = logger;
    }

    public async Task<IEnumerable<HeroSlideDto>> GetActiveSlidesAsync()
    {
        const string sql = "SELECT * FROM HeroSlides WHERE IsActive = 1 ORDER BY DisplayOrder ASC, CreatedAt DESC";
        using var connection = _dbConnectionFactory.CreateConnection();
        return await connection.QueryAsync<HeroSlideDto>(sql);
    }

    public async Task<IEnumerable<HeroSlideDto>> GetAllSlidesAsync()
    {
        const string sql = "SELECT * FROM HeroSlides ORDER BY DisplayOrder ASC, CreatedAt DESC";
        using var connection = _dbConnectionFactory.CreateConnection();
        return await connection.QueryAsync<HeroSlideDto>(sql);
    }

    public async Task<HeroSlideDto?> GetSlideByIdAsync(string id)
    {
        const string sql = "SELECT * FROM HeroSlides WHERE Id = @Id";
        using var connection = _dbConnectionFactory.CreateConnection();
        return await connection.QueryFirstOrDefaultAsync<HeroSlideDto>(sql, new { Id = id });
    }

    public async Task<HeroSlideDto> CreateSlideAsync(CreateHeroSlideDto dto)
    {
        var id = Guid.NewGuid().ToString();
        const string sql = @"
            INSERT INTO HeroSlides (Id, Title, Subtitle, ImagePath, ButtonText, ButtonLink, DisplayOrder, IsActive)
            VALUES (@Id, @Title, @Subtitle, @ImagePath, @ButtonText, @ButtonLink, @DisplayOrder, @IsActive);
            SELECT * FROM HeroSlides WHERE Id = @Id;";

        using var connection = _dbConnectionFactory.CreateConnection();
        return await connection.QuerySingleAsync<HeroSlideDto>(sql, new
        {
            Id = id,
            dto.Title,
            dto.Subtitle,
            dto.ImagePath,
            dto.ButtonText,
            dto.ButtonLink,
            dto.DisplayOrder,
            dto.IsActive
        });
    }

    public async Task<bool> UpdateSlideAsync(string id, CreateHeroSlideDto dto)
    {
        const string sql = @"
            UPDATE HeroSlides SET 
                Title = @Title, 
                Subtitle = @Subtitle, 
                ImagePath = @ImagePath, 
                ButtonText = @ButtonText, 
                ButtonLink = @ButtonLink, 
                DisplayOrder = @DisplayOrder, 
                IsActive = @IsActive
            WHERE Id = @Id";

        using var connection = _dbConnectionFactory.CreateConnection();
        var rows = await connection.ExecuteAsync(sql, new
        {
            Id = id,
            dto.Title,
            dto.Subtitle,
            dto.ImagePath,
            dto.ButtonText,
            dto.ButtonLink,
            dto.DisplayOrder,
            dto.IsActive
        });

        return rows > 0;
    }

    public async Task<bool> DeleteSlideAsync(string id)
    {
        const string sql = "DELETE FROM HeroSlides WHERE Id = @Id";
        using var connection = _dbConnectionFactory.CreateConnection();
        var rows = await connection.ExecuteAsync(sql, new { Id = id });
        return rows > 0;
    }

    public async Task<bool> ToggleSlideStatusAsync(string id)
    {
        const string sql = "UPDATE HeroSlides SET IsActive = IsActive ^ 1 WHERE Id = @Id";
        using var connection = _dbConnectionFactory.CreateConnection();
        var rows = await connection.ExecuteAsync(sql, new { Id = id });
        return rows > 0;
    }
}
