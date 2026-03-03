using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authorization;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Controllers.Admin;

/// <summary>
/// Admin Contacts API - Management endpoints
/// </summary>
[ApiController]
[Route("api/admin/contacts")]
[Authorize(Roles = "Admin")]
public class AdminContactsController : ControllerBase
{
    private readonly IContactService _contactService;
    private readonly ILogger<AdminContactsController> _logger;

    public AdminContactsController(IContactService contactService, ILogger<AdminContactsController> logger)
    {
        _contactService = contactService;
        _logger = logger;
    }

    /// <summary>
    /// Get paginated contacts with optional search and filters
    /// </summary>
    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<ContactDto>), 200)]
    public async Task<IActionResult> GetContacts(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null,
        [FromQuery] DateTime? fromDate = null,
        [FromQuery] DateTime? toDate = null)
    {
        _logger.LogInformation(
            "Getting contacts page {Page} with page size {PageSize}, search: {Search}, fromDate: {FromDate}, toDate: {ToDate}", 
            page, pageSize, search, fromDate, toDate);
        
        var result = await _contactService.GetPagedContactsAsync(page, pageSize, search, fromDate, toDate);
        
        return Ok(result);
    }

    /// <summary>
    /// Get contact by ID
    /// </summary>
    [HttpGet("{id}")]
    [ProducesResponseType(typeof(ContactDto), 200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> GetContactById(string id)
    {
        _logger.LogInformation("Fetching contact: {ContactId}", id);
        var contact = await _contactService.GetContactByIdAsync(id);
        
        if (contact == null)
        {
            return NotFound(new { message = $"Contact with ID '{id}' not found" });
        }
        
        return Ok(contact);
    }

    /// <summary>
    /// Update contact status
    /// </summary>
    [HttpPatch("{id}/status")]
    [ProducesResponseType(200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> UpdateStatus(string id, [FromBody] UpdateContactStatusDto dto)
    {
        _logger.LogInformation("Updating status for contact {Id} to {Status}", id, dto.Status);
        
        var result = await _contactService.UpdateContactStatusAsync(id, dto.Status);
        
        if (!result)
        {
            return NotFound(new { message = $"Contact with ID '{id}' not found" });
        }
        
        return Ok(new { message = "Status updated successfully" });
    }

    /// <summary>
    /// Soft delete contact
    /// </summary>
    [HttpDelete("{id}")]
    [ProducesResponseType(200)]
    [ProducesResponseType(404)]
    public async Task<IActionResult> DeleteContact(string id)
    {
        _logger.LogInformation("Deleting contact {Id}", id);
        
        var result = await _contactService.DeleteContactAsync(id);
        
        if (!result)
        {
            return NotFound(new { message = $"Contact with ID '{id}' not found" });
        }
        
        return Ok(new { message = "Contact deleted successfully" });
    }
}
