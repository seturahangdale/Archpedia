using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;

namespace ArkPedia.Api.Controllers;

/// <summary>
/// Projects API - Manages both public and admin project operations
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class ProjectsController : ControllerBase
{
    private readonly IProjectService _projectService;
    private readonly ILogger<ProjectsController> _logger;

    public ProjectsController(IProjectService projectService, ILogger<ProjectsController> logger)
    {
        _projectService = projectService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<IActionResult> GetAllProjects([FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await _projectService.GetAllProjectsAsync(page, pageSize);
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetProjectById(string id)
    {
        var project = await _projectService.GetProjectByIdAsync(id);
        if (project == null) return NotFound();
        return Ok(project);
    }

    [HttpGet("category/{category}")]
    public async Task<IActionResult> GetProjectsByCategory(string category, [FromQuery] int page = 1, [FromQuery] int pageSize = 20)
    {
        var result = await _projectService.GetProjectsByCategoryAsync(category, page, pageSize);
        return Ok(result);
    }

    [HttpGet("featured")]
    public async Task<IActionResult> GetFeaturedProjects()
    {
        var projects = await _projectService.GetFeaturedProjectsAsync();
        return Ok(projects);
    }

    [HttpGet("trending")]
    public async Task<IActionResult> GetTrendingProjects()
    {
        var projects = await _projectService.GetTrendingProjectsAsync();
        return Ok(projects);
    }

    [HttpGet("search")]
    public async Task<IActionResult> SearchProjects([FromQuery] ProjectSearchFilter filter)
    {
        var projects = await _projectService.SearchProjectsAsync(filter);
        return Ok(projects);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateProject([FromBody] ProjectCreateDto dto)
    {
        var project = await _projectService.CreateProjectAsync(dto);
        return CreatedAtAction(nameof(GetProjectById), new { id = project.Id }, project);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateProject(string id, [FromBody] ProjectCreateDto dto)
    {
        var project = await _projectService.UpdateProjectAsync(id, dto);
        if (project == null) return NotFound();
        return Ok(project);
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteProject(string id)
    {
        var result = await _projectService.DeleteProjectAsync(id);
        if (!result) return NotFound();
        return NoContent();
    }

    [HttpPost("{id}/toggle-visibility")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ToggleVisibility(string id)
    {
        var result = await _projectService.ToggleVisibilityAsync(id);
        if (!result) return NotFound();
        return Ok(new { success = true });
    }
}
