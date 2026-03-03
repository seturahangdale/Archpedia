using System.Data;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;
using Dapper;
using Microsoft.Data.SqlClient;

namespace ArkPedia.Api.Services.Implementations;

public class ProjectService : IProjectService
{
    private readonly IDbConnectionFactory _dbConnectionFactory;
    private readonly ILogger<ProjectService> _logger;

    public ProjectService(IDbConnectionFactory dbConnectionFactory, ILogger<ProjectService> logger)
    {
        _dbConnectionFactory = dbConnectionFactory;
        _logger = logger;
    }

    private const string ProjectFields = @"
        Id, Title, Category, Subcategory, Description, PlotSize, Floors, Facing, Style, 
        MainImage, FloorPlanImages, Elevation3DImages, FloorPlan3DImages, InteriorImages, SiteViewImages,
        IsFeatured, IsTrending, IsLoved, IsInterior, IsVisibleToUser, Code, CreatedAt, ImagePath,
        CadFile, MaxFile, ElevationFile, SampleFile";

    public async Task<PagedResult<ProjectDto>> GetAllProjectsAsync(int page = 1, int pageSize = 20)
    {
        var offset = (page - 1) * pageSize;
        const string sql = $@"
            SELECT COUNT(*) FROM Projects;
            SELECT {ProjectFields} FROM Projects 
            ORDER BY CreatedAt DESC
            OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY";

        using var connection = _dbConnectionFactory.CreateConnection();
        using var multi = await connection.QueryMultipleAsync(sql, new { Offset = offset, PageSize = pageSize });
        
        var totalCount = await multi.ReadSingleAsync<int>();
        var projects = await multi.ReadAsync<dynamic>();

        return new PagedResult<ProjectDto>
        {
            Items = projects.Select(p => (ProjectDto)MapProject(p)).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<ProjectDto?> GetProjectByIdAsync(string id)
    {
        const string sql = $@"SELECT {ProjectFields} FROM Projects WHERE Id = @Id";
        using var connection = _dbConnectionFactory.CreateConnection();
        var project = await connection.QuerySingleOrDefaultAsync<dynamic>(sql, new { Id = id });
        return project != null ? MapProject(project) : null;
    }

    public async Task<PagedResult<ProjectDto>> GetProjectsByCategoryAsync(string category, int page = 1, int pageSize = 20)
    {
        var offset = (page - 1) * pageSize;
        const string sql = $@"
            SELECT COUNT(*) FROM Projects WHERE Category = @Category AND IsVisibleToUser = 1;
            SELECT {ProjectFields} FROM Projects 
            WHERE Category = @Category AND IsVisibleToUser = 1 
            ORDER BY CreatedAt DESC
            OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY";

        using var connection = _dbConnectionFactory.CreateConnection();
        using var multi = await connection.QueryMultipleAsync(sql, new { Category = category, Offset = offset, PageSize = pageSize });
        
        var totalCount = await multi.ReadSingleAsync<int>();
        var projects = await multi.ReadAsync<dynamic>();

        return new PagedResult<ProjectDto>
        {
            Items = projects.Select(p => (ProjectDto)MapProject(p)).ToList(),
            TotalCount = totalCount,
            Page = page,
            PageSize = pageSize
        };
    }

    public async Task<List<ProjectDto>> GetFeaturedProjectsAsync()
    {
        const string sql = $@"SELECT {ProjectFields} FROM Projects WHERE IsFeatured = 1 AND IsVisibleToUser = 1 ORDER BY CreatedAt DESC";
        using var connection = _dbConnectionFactory.CreateConnection();
        var projects = await connection.QueryAsync<dynamic>(sql);
        return projects.Select(p => (ProjectDto)MapProject(p)).ToList();
    }

    public async Task<List<ProjectDto>> GetTrendingProjectsAsync()
    {
        const string sql = $@"SELECT {ProjectFields} FROM Projects WHERE IsTrending = 1 AND IsVisibleToUser = 1 ORDER BY CreatedAt DESC";
        using var connection = _dbConnectionFactory.CreateConnection();
        var projects = await connection.QueryAsync<dynamic>(sql);
        return projects.Select(p => (ProjectDto)MapProject(p)).ToList();
    }

    public async Task<PagedResult<ProjectDto>> SearchProjectsAsync(ProjectSearchFilter filter)
    {
        var whereClause = "WHERE IsVisibleToUser = 1";
        var parameters = new DynamicParameters();

        if (!string.IsNullOrWhiteSpace(filter.Keyword))
        {
            whereClause += " AND (Title LIKE @Keyword OR Description LIKE @Keyword OR Code LIKE @Keyword)";
            parameters.Add("@Keyword", $"%{filter.Keyword}%");
        }

        if (!string.IsNullOrWhiteSpace(filter.Category))
        {
            whereClause += " AND Category = @Category";
            parameters.Add("@Category", filter.Category);
        }

        if (!string.IsNullOrWhiteSpace(filter.Subcategory))
        {
            whereClause += " AND Subcategory = @Subcategory";
            parameters.Add("@Subcategory", filter.Subcategory);
        }

        if (!string.IsNullOrWhiteSpace(filter.PlotSize))
        {
            whereClause += " AND PlotSize LIKE @PlotSize";
            parameters.Add("@PlotSize", $"%{filter.PlotSize}%");
        }

        if (filter.Floors.HasValue)
        {
            whereClause += " AND Floors = @Floors";
            parameters.Add("@Floors", filter.Floors.Value);
        }

        if (!string.IsNullOrWhiteSpace(filter.Facing))
        {
            whereClause += " AND Facing = @Facing";
            parameters.Add("@Facing", filter.Facing);
        }

        if (!string.IsNullOrWhiteSpace(filter.Style))
        {
            whereClause += " AND Style = @Style";
            parameters.Add("@Style", filter.Style);
        }

        if (filter.IsFeatured.HasValue)
        {
            whereClause += " AND IsFeatured = @IsFeatured";
            parameters.Add("@IsFeatured", filter.IsFeatured.Value);
        }

        if (filter.IsTrending.HasValue)
        {
            whereClause += " AND IsTrending = @IsTrending";
            parameters.Add("@IsTrending", filter.IsTrending.Value);
        }

        if (filter.IsLoved.HasValue)
        {
            whereClause += " AND IsLoved = @IsLoved";
            parameters.Add("@IsLoved", filter.IsLoved.Value);
        }

        if (filter.IsInterior.HasValue)
        {
            whereClause += " AND IsInterior = @IsInterior";
            parameters.Add("@IsInterior", filter.IsInterior.Value);
        }

        var offset = (filter.Page - 1) * filter.PageSize;
        parameters.Add("@Offset", offset);
        parameters.Add("@PageSize", filter.PageSize);

        var sql = $@"
            SELECT COUNT(*) FROM Projects {whereClause};
            SELECT {ProjectFields} FROM Projects 
            {whereClause}
            ORDER BY CreatedAt DESC
            OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY";

        using var connection = _dbConnectionFactory.CreateConnection();
        using var multi = await connection.QueryMultipleAsync(sql, parameters);
        
        var totalCount = await multi.ReadSingleAsync<int>();
        var projects = await multi.ReadAsync<dynamic>();

        return new PagedResult<ProjectDto>
        {
            Items = projects.Select(p => (ProjectDto)MapProject(p)).ToList(),
            TotalCount = totalCount,
            Page = filter.Page,
            PageSize = filter.PageSize
        };
    }

    public async Task<ProjectDto> CreateProjectAsync(ProjectCreateDto dto)
    {
        var id = Guid.NewGuid().ToString();
        var code = dto.Title.Substring(0, Math.Min(3, dto.Title.Length)).ToUpper() + "-" + new Random().Next(100, 999);

        const string sql = @"
            INSERT INTO Projects (
                Id, Title, Category, Subcategory, Description, PlotSize, Floors, Facing, Style, 
                MainImage, FloorPlanImages, Elevation3DImages, FloorPlan3DImages, InteriorImages, SiteViewImages,
                IsFeatured, IsTrending, IsLoved, IsInterior, IsVisibleToUser, Code, CreatedAt, ImagePath, 
                CadFile, MaxFile, ElevationFile, SampleFile
            ) VALUES (
                @Id, @Title, @Category, @Subcategory, @Description, @PlotSize, @Floors, @Facing, @Style, 
                @MainImage, @FloorPlanImages, @Elevation3DImages, @FloorPlan3DImages, @InteriorImages, @SiteViewImages,
                @IsFeatured, @IsTrending, @IsLoved, @IsInterior, @IsVisibleToUser, @Code, GETUTCDATE(), @ImagePath,
                @CadFile, @MaxFile, @ElevationFile, @SampleFile
            );";

        using var connection = _dbConnectionFactory.CreateConnection();
        await connection.ExecuteAsync(sql, new
        {
            Id = id,
            dto.Title,
            dto.Category,
            dto.Subcategory,
            dto.Description,
            dto.PlotSize,
            dto.Floors,
            dto.Facing,
            dto.Style,
            MainImage = dto.Images.Main,
            FloorPlanImages = JoinImages(dto.Images.FloorPlan),
            Elevation3DImages = JoinImages(dto.Images.Elevation3D),
            FloorPlan3DImages = JoinImages(dto.Images.FloorPlan3D),
            InteriorImages = JoinImages(dto.Images.Interior),
            SiteViewImages = JoinImages(dto.Images.SiteView),
            dto.IsFeatured,
            dto.IsTrending,
            dto.IsLoved,
            dto.IsInterior,
            dto.IsVisibleToUser,
            Code = code,
            dto.ImagePath,
            dto.CadFile,
            dto.MaxFile,
            dto.ElevationFile,
            dto.SampleFile
        });

        return (await GetProjectByIdAsync(id))!;
    }

    public async Task<ProjectDto?> UpdateProjectAsync(string id, ProjectCreateDto dto)
    {
        const string sql = @"
            UPDATE Projects SET 
                Title = @Title, Category = @Category, Subcategory = @Subcategory, Description = @Description, 
                PlotSize = @PlotSize, Floors = @Floors, Facing = @Facing, Style = @Style, 
                MainImage = @MainImage, FloorPlanImages = @FloorPlanImages, 
                Elevation3DImages = @Elevation3DImages, FloorPlan3DImages = @FloorPlan3DImages, 
                InteriorImages = @InteriorImages, SiteViewImages = @SiteViewImages,
                IsFeatured = @IsFeatured, IsTrending = @IsTrending, IsLoved = @IsLoved, 
                IsInterior = @IsInterior, IsVisibleToUser = @IsVisibleToUser, ImagePath = @ImagePath,
                CadFile = @CadFile, MaxFile = @MaxFile, ElevationFile = @ElevationFile, SampleFile = @SampleFile
            WHERE Id = @Id";

        using var connection = _dbConnectionFactory.CreateConnection();
        var rows = await connection.ExecuteAsync(sql, new
        {
            Id = id,
            dto.Title,
            dto.Category,
            dto.Subcategory,
            dto.Description,
            dto.PlotSize,
            dto.Floors,
            dto.Facing,
            dto.Style,
            MainImage = dto.Images.Main,
            FloorPlanImages = JoinImages(dto.Images.FloorPlan),
            Elevation3DImages = JoinImages(dto.Images.Elevation3D),
            FloorPlan3DImages = JoinImages(dto.Images.FloorPlan3D),
            InteriorImages = JoinImages(dto.Images.Interior),
            SiteViewImages = JoinImages(dto.Images.SiteView),
            dto.IsFeatured,
            dto.IsTrending,
            dto.IsLoved,
            dto.IsInterior,
            dto.IsVisibleToUser,
            dto.ImagePath,
            dto.CadFile,
            dto.MaxFile,
            dto.ElevationFile,
            dto.SampleFile
        });

        return rows > 0 ? await GetProjectByIdAsync(id) : null;
    }

    public async Task<bool> DeleteProjectAsync(string id)
    {
        const string sql = "DELETE FROM Projects WHERE Id = @Id";
        using var connection = _dbConnectionFactory.CreateConnection();
        var rows = await connection.ExecuteAsync(sql, new { Id = id });
        return rows > 0;
    }

    public async Task<bool> ToggleVisibilityAsync(string id)
    {
        const string sql = "UPDATE Projects SET IsVisibleToUser = IsVisibleToUser ^ 1 WHERE Id = @Id";
        using var connection = _dbConnectionFactory.CreateConnection();
        var rows = await connection.ExecuteAsync(sql, new { Id = id });
        return rows > 0;
    }

    private static ProjectDto MapProject(dynamic p)
    {
        return new ProjectDto
        {
            Id = p.Id,
            Title = p.Title,
            Category = p.Category,
            Subcategory = p.Subcategory,
            Description = p.Description ?? string.Empty,
            PlotSize = p.PlotSize,
            Floors = p.Floors,
            Facing = p.Facing,
            Style = p.Style,
            Images = new ProjectImagesDto
            {
                Main = p.MainImage ?? string.Empty,
                FloorPlan = SplitImages(p.FloorPlanImages),
                Elevation3D = SplitImages(p.Elevation3DImages),
                FloorPlan3D = SplitImages(p.FloorPlan3DImages),
                Interior = SplitImages(p.InteriorImages),
                SiteView = SplitImages(p.SiteViewImages)
            },
            ImagePath = p.ImagePath,
            CadFile = p.CadFile,
            MaxFile = p.MaxFile,
            ElevationFile = p.ElevationFile,
            SampleFile = p.SampleFile,
            IsFeatured = p.IsFeatured,
            IsTrending = p.IsTrending,
            IsLoved = p.IsLoved,
            IsInterior = p.IsInterior,
            IsVisibleToUser = p.IsVisibleToUser,
            Code = p.Code,
            CreatedAt = (DateTime)p.CreatedAt
        };
    }

    private static string JoinImages(List<string>? images)
    {
        return images != null ? string.Join(",", images) : string.Empty;
    }

    private static List<string> SplitImages(string? images)
    {
        if (string.IsNullOrWhiteSpace(images)) return new List<string>();
        return images.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList();
    }
}
