using System.Data;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;
using Microsoft.Data.SqlClient;

namespace ArkPedia.Api.Services.Implementations;

/// <summary>
/// Contact service implementation using ADO.NET
/// </summary>
public class ContactService : IContactService
{
    private readonly IDbConnectionFactory _dbConnectionFactory;
    private readonly ILogger<ContactService> _logger;

    public ContactService(IDbConnectionFactory dbConnectionFactory, ILogger<ContactService> logger)
    {
        _dbConnectionFactory = dbConnectionFactory;
        _logger = logger;
    }

    public async Task<ContactDto> CreateContactAsync(ContactCreateDto contact)
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        if (connection.State != ConnectionState.Open) connection.Open();

        // Create new contact
        var newContact = new ContactDto
        {
            Id = Guid.NewGuid().ToString(),
            Name = contact.Name,
            Email = contact.Email,
            Phone = contact.Phone,
            Message = contact.Message,
            PlotSize = contact.PlotSize,
            Requirement = contact.Requirement,
            CreatedAt = DateTime.UtcNow
        };

        const string sql = @"
            INSERT INTO Contacts (Id, Name, Email, Phone, Message, PlotSize, Requirement, Status, IsDeleted, CreatedAt)
            VALUES (@Id, @Name, @Email, @Phone, @Message, @PlotSize, @Requirement, @Status, @IsDeleted, @CreatedAt)";

        using var command = (SqlCommand)connection.CreateCommand();
        command.CommandText = sql;
        command.Parameters.AddWithValue("@Id", newContact.Id);
        command.Parameters.AddWithValue("@Name", newContact.Name);
        command.Parameters.AddWithValue("@Email", newContact.Email);
        command.Parameters.AddWithValue("@Phone", newContact.Phone ?? (object)DBNull.Value);
        command.Parameters.AddWithValue("@Message", newContact.Message ?? (object)DBNull.Value);
        command.Parameters.AddWithValue("@PlotSize", newContact.PlotSize ?? (object)DBNull.Value);
        command.Parameters.AddWithValue("@Requirement", newContact.Requirement ?? (object)DBNull.Value);
        command.Parameters.AddWithValue("@Status", "New");
        command.Parameters.AddWithValue("@IsDeleted", false);
        command.Parameters.AddWithValue("@CreatedAt", newContact.CreatedAt);

        await command.ExecuteNonQueryAsync();

        _logger.LogInformation("Contact submission created successfully with ID: {Id}", newContact.Id);

        return newContact;
    }

    public async Task<List<ContactDto>> GetAllContactsAsync()
    {
        var contacts = new List<ContactDto>();
        const string sql = "SELECT Id, Name, Email, Phone, Message, PlotSize, Requirement, Status, CreatedAt FROM Contacts WHERE IsDeleted = 0 ORDER BY CreatedAt DESC";

        using var connection = _dbConnectionFactory.CreateConnection();
        if (connection.State != ConnectionState.Open) connection.Open();

        using var command = (SqlCommand)connection.CreateCommand();
        command.CommandText = sql;

        using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            contacts.Add(MapContact(reader));
        }

        return contacts;
    }

    public async Task<ContactDto?> GetContactByIdAsync(string id)
    {
        const string sql = "SELECT Id, Name, Email, Phone, Message, PlotSize, Requirement, Status, CreatedAt FROM Contacts WHERE Id = @Id";

        using var connection = _dbConnectionFactory.CreateConnection();
        if (connection.State != ConnectionState.Open) connection.Open();

        using var command = (SqlCommand)connection.CreateCommand();
        command.CommandText = sql;
        command.Parameters.AddWithValue("@Id", id);

        using var reader = await command.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return MapContact(reader);
        }

        return null;
    }

    public async Task<PagedResult<ContactDto>> GetPagedContactsAsync(
        int page, 
        int pageSize, 
        string? search = null, 
        DateTime? fromDate = null, 
        DateTime? toDate = null)
    {
        // Calculate offset
        var offset = (page - 1) * pageSize;

        using var connection = _dbConnectionFactory.CreateConnection();
        if (connection.State != ConnectionState.Open) connection.Open();

        // Build WHERE clause
        var whereConditions = new List<string> { "IsDeleted = 0" };
        
        if (!string.IsNullOrWhiteSpace(search))
        {
            whereConditions.Add("(Name LIKE @Search OR Email LIKE @Search OR Phone LIKE @Search)");
        }
        
        if (fromDate.HasValue)
        {
            whereConditions.Add("CreatedAt >= @FromDate");
        }
        
        if (toDate.HasValue)
        {
            whereConditions.Add("CreatedAt <= @ToDate");
        }

        var whereClause = whereConditions.Count > 0 
            ? "WHERE " + string.Join(" AND ", whereConditions) 
            : "";

        // Get total count with filters
        var countSql = $"SELECT COUNT(*) FROM Contacts {whereClause}";
        
        using var countCommand = (SqlCommand)connection.CreateCommand();
        countCommand.CommandText = countSql;
        
        if (!string.IsNullOrWhiteSpace(search))
        {
            countCommand.Parameters.AddWithValue("@Search", $"%{search}%");
        }
        if (fromDate.HasValue)
        {
            countCommand.Parameters.AddWithValue("@FromDate", fromDate.Value);
        }
        if (toDate.HasValue)
        {
            countCommand.Parameters.AddWithValue("@ToDate", toDate.Value);
        }
        
        var totalCount = (int)await countCommand.ExecuteScalarAsync();

        // Calculate total pages
        var totalPages = totalCount > 0 ? (int)Math.Ceiling(totalCount / (double)pageSize) : 1;

        // Get paginated data with filters
        var sql = $@"
            SELECT Id, Name, Email, Phone, Message, PlotSize, Requirement, Status, CreatedAt 
            FROM Contacts 
            {whereClause}
            ORDER BY CreatedAt DESC
            OFFSET @Offset ROWS
            FETCH NEXT @PageSize ROWS ONLY";

        var contacts = new List<ContactDto>();

        using var command = (SqlCommand)connection.CreateCommand();
        command.CommandText = sql;
        command.Parameters.AddWithValue("@Offset", offset);
        command.Parameters.AddWithValue("@PageSize", pageSize);
        
        if (!string.IsNullOrWhiteSpace(search))
        {
            command.Parameters.AddWithValue("@Search", $"%{search}%");
        }
        if (fromDate.HasValue)
        {
            command.Parameters.AddWithValue("@FromDate", fromDate.Value);
        }
        if (toDate.HasValue)
        {
            command.Parameters.AddWithValue("@ToDate", toDate.Value);
        }

        using var reader = await command.ExecuteReaderAsync();
        while (await reader.ReadAsync())
        {
            contacts.Add(MapContact(reader));
        }

        return new PagedResult<ContactDto>
        {
            Items = contacts,
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount,
            TotalPages = totalPages
        };
    }

    public async Task<bool> UpdateContactStatusAsync(string id, string status)
    {
        const string sql = "UPDATE Contacts SET Status = @Status WHERE Id = @Id AND IsDeleted = 0";
        
        using var connection = _dbConnectionFactory.CreateConnection();
        if (connection.State != ConnectionState.Open) connection.Open();

        using var command = (SqlCommand)connection.CreateCommand();
        command.CommandText = sql;
        command.Parameters.AddWithValue("@Id", id);
        command.Parameters.AddWithValue("@Status", status);

        var rowsAffected = await command.ExecuteNonQueryAsync();
        
        _logger.LogInformation("Updated status for contact {Id} to {Status}", id, status);
        
        return rowsAffected > 0;
    }

    public async Task<bool> DeleteContactAsync(string id)
    {
        const string sql = "UPDATE Contacts SET IsDeleted = 1 WHERE Id = @Id";
        
        using var connection = _dbConnectionFactory.CreateConnection();
        if (connection.State != ConnectionState.Open) connection.Open();

        using var command = (SqlCommand)connection.CreateCommand();
        command.CommandText = sql;
        command.Parameters.AddWithValue("@Id", id);

        var rowsAffected = await command.ExecuteNonQueryAsync();
        
        _logger.LogInformation("Soft deleted contact {Id}", id);
        
        return rowsAffected > 0;
    }

    private static ContactDto MapContact(SqlDataReader reader)
    {
        return new ContactDto
        {
            Id = reader["Id"].ToString()!,
            Name = reader["Name"].ToString()!,
            Email = reader["Email"].ToString()!,
            Phone = reader["Phone"].ToString()!,
            Message = reader["Message"].ToString()!,
            PlotSize = reader["PlotSize"]?.ToString(),
            Requirement = reader["Requirement"]?.ToString(),
            Status = reader["Status"].ToString() ?? "New",
            CreatedAt = (DateTime)reader["CreatedAt"]
        };
    }
}
