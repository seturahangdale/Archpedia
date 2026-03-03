using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.Services.Interfaces;
using Microsoft.AspNetCore.Authorization;

namespace ArkPedia.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class HeroSlidesController : ControllerBase
{
    private readonly IHeroSlideService _heroSlideService;

    public HeroSlidesController(IHeroSlideService heroSlideService)
    {
        _heroSlideService = heroSlideService;
    }

    [HttpGet]
    public async Task<IActionResult> GetActiveSlides()
    {
        var slides = await _heroSlideService.GetActiveSlidesAsync();
        return Ok(slides);
    }

    [HttpGet("all")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllSlides()
    {
        var slides = await _heroSlideService.GetAllSlidesAsync();
        return Ok(slides);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetSlideById(string id)
    {
        var slide = await _heroSlideService.GetSlideByIdAsync(id);
        if (slide == null) return NotFound();
        return Ok(slide);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> CreateSlide([FromBody] CreateHeroSlideDto dto)
    {
        var slide = await _heroSlideService.CreateSlideAsync(dto);
        return CreatedAtAction(nameof(GetSlideById), new { id = slide.Id }, slide);
    }

    [HttpPut("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> UpdateSlide(string id, [FromBody] CreateHeroSlideDto dto)
    {
        var result = await _heroSlideService.UpdateSlideAsync(id, dto);
        if (!result) return NotFound();
        return Ok(new { success = true });
    }

    [HttpDelete("{id}")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> DeleteSlide(string id)
    {
        var result = await _heroSlideService.DeleteSlideAsync(id);
        if (!result) return NotFound();
        return NoContent();
    }

    [HttpPost("{id}/toggle-status")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> ToggleStatus(string id)
    {
        var result = await _heroSlideService.ToggleSlideStatusAsync(id);
        if (!result) return NotFound();
        return Ok(new { success = true });
    }
}
