using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;

namespace ArkPedia.Api.Services.Interfaces;

/// <summary>
/// Service interface for project operations
/// </summary>
public interface IProjectService
{
    Task<PagedResult<ProjectDto>> GetAllProjectsAsync(int page = 1, int pageSize = 20);
    Task<ProjectDto?> GetProjectByIdAsync(string id);
    Task<PagedResult<ProjectDto>> GetProjectsByCategoryAsync(string category, int page = 1, int pageSize = 20);
    Task<List<ProjectDto>> GetFeaturedProjectsAsync();
    Task<List<ProjectDto>> GetTrendingProjectsAsync();
    Task<PagedResult<ProjectDto>> SearchProjectsAsync(ProjectSearchFilter filter);
    Task<ProjectDto> CreateProjectAsync(ProjectCreateDto project);
    Task<ProjectDto?> UpdateProjectAsync(string id, ProjectCreateDto project);
    Task<bool> DeleteProjectAsync(string id);
    Task<bool> ToggleVisibilityAsync(string id);
}
