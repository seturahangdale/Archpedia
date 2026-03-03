using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;

namespace ArkPedia.Api.Services.Interfaces;

/// <summary>
/// Service interface for contact operations
/// </summary>
public interface IContactService
{
    Task<ContactDto> CreateContactAsync(ContactCreateDto contact);
    Task<List<ContactDto>> GetAllContactsAsync();
    Task<ContactDto?> GetContactByIdAsync(string id);
    Task<PagedResult<ContactDto>> GetPagedContactsAsync(
        int page, 
        int pageSize, 
        string? search = null, 
        DateTime? fromDate = null, 
        DateTime? toDate = null);
    Task<bool> UpdateContactStatusAsync(string id, string status);
    Task<bool> DeleteContactAsync(string id);
}
