using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Controllers.Admin;

/// <summary>
/// Admin Projects API - Management endpoints
/// </summary>
[ApiController]
[Route("api/admin/projects")]
public class AdminProjectsController : ControllerBase
{
    private readonly IProjectService _projectService;
    private readonly ILogger<AdminProjectsController> _logger;

    public AdminProjectsController(IProjectService projectService, ILogger<AdminProjectsController> logger)
    {
        _projectService = projectService;
        _logger = logger;
    }

    /// <summary>
    /// Create new project
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<ProjectDto>), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> CreateProject([FromBody] ProjectCreateDto project)
    {
        _logger.LogInformation("Creating new project: {ProjectTitle}", project.Title);
        
        var created = await _projectService.CreateProjectAsync(project);
        
        return Ok(new ApiResponse<ProjectDto>
        {
            Success = true,
            Message = "Project created successfully",
            Data = created
        });
    }

    /// <summary>
    /// Update existing project
    /// </summary>
    [HttpPut("{id}")]
    [ProducesResponseType(typeof(ApiResponse<ProjectDto>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> UpdateProject(string id, [FromBody] ProjectCreateDto project)
    {
        _logger.LogInformation("Updating project: {ProjectId}", id);
        
        var updated = await _projectService.UpdateProjectAsync(id, project);
        
        if (updated == null)
        {
            return NotFound(new ErrorResponse
            {
                StatusCode = 404,
                Message = $"Project with ID '{id}' not found"
            });
        }
        
        return Ok(new ApiResponse<ProjectDto>
        {
            Success = true,
            Message = "Project updated successfully",
            Data = updated
        });
    }

    /// <summary>
    /// Delete project
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType(typeof(ApiResponse<object>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> DeleteProject(string id)
    {
        _logger.LogInformation("Deleting project: {ProjectId}", id);
        
        var deleted = await _projectService.DeleteProjectAsync(id);
        
        if (!deleted)
        {
            return NotFound(new ErrorResponse
            {
                StatusCode = 404,
                Message = $"Project with ID '{id}' not found"
            });
        }
        
        return Ok(new ApiResponse<object>
        {
            Success = true,
            Message = "Project deleted successfully"
        });
    }

    /// <summary>
    /// Toggle project visibility
    /// </summary>
    [HttpPatch("{id}/visibility")]
    [ProducesResponseType(typeof(ApiResponse<object>), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> ToggleVisibility(string id)
    {
        _logger.LogInformation("Toggling visibility for project: {ProjectId}", id);
        
        var toggled = await _projectService.ToggleVisibilityAsync(id);
        
        if (!toggled)
        {
            return NotFound(new ErrorResponse
            {
                StatusCode = 404,
                Message = $"Project with ID '{id}' not found"
            });
        }
        
        return Ok(new ApiResponse<object>
        {
            Success = true,
            Message = "Project visibility toggled successfully"
        });
    }
}
