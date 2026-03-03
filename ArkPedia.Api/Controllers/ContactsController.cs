using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;
using Microsoft.AspNetCore.RateLimiting;

namespace ArkPedia.Api.Controllers;

/// <summary>
/// Contacts API - Public submission endpoint
/// </summary>
[ApiController]
[Route("api/[controller]")]
[EnableRateLimiting("fixed")]
public class ContactsController : ControllerBase
{
    private readonly IContactService _contactService;
    private readonly ILogger<ContactsController> _logger;

    public ContactsController(
        IContactService contactService,
        ILogger<ContactsController> logger)
    {
        _contactService = contactService;
        _logger = logger;
    }

    /// <summary>
    /// Submit contact form
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<ContactDto>), 200)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> CreateContact(
        [FromBody] ContactCreateDto contact)
    {
        _logger.LogInformation(
            "Creating new contact from: {Name}, {Email}",
            contact.Name,
            contact.Email);

        var created = await _contactService.CreateContactAsync(contact);

        return Ok(new ApiResponse<ContactDto>
        {
            Success = true,
            Message = "Contact form submitted successfully",
            Data = created
        });
    }
}
