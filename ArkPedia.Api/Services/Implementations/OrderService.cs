using System.Data;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.Services.Interfaces;
using Dapper;
using Microsoft.Data.SqlClient;

namespace ArkPedia.Api.Services.Implementations;

/// <summary>
/// Order service implementation using Dapper
/// </summary>
public class OrderService : IOrderService
{
    private readonly IDbConnectionFactory _dbConnectionFactory;
    private readonly ILogger<OrderService> _logger;

    public OrderService(IDbConnectionFactory dbConnectionFactory, ILogger<OrderService> logger)
    {
        _dbConnectionFactory = dbConnectionFactory;
        _logger = logger;
    }

    public async Task<OrderDto> CreateOrderAsync(OrderCreateDto order)
    {
        var newOrder = new OrderDto
        {
            Id = Guid.NewGuid().ToString(),
            Name = order.Name,
            Phone = order.Phone,
            Email = order.Email,
            City = order.City,
            PackId = order.PackId,
            PackName = GetPackName(order.PackId),
            Notes = order.Notes,
            CreatedAt = DateTime.UtcNow,
            Status = "Pending"
        };

        const string sql = @"
            INSERT INTO Orders (Id, Name, Phone, Email, City, PackId, PackName, Notes, CreatedAt, Status)
            VALUES (@Id, @Name, @Phone, @Email, @City, @PackId, @PackName, @Notes, @CreatedAt, @Status)";

        using var connection = _dbConnectionFactory.CreateConnection();
        await connection.ExecuteAsync(sql, newOrder);

        _logger.LogInformation("Order created successfully with ID: {Id}", newOrder.Id);

        return newOrder;
    }

    public async Task<List<OrderDto>> GetAllOrdersAsync()
    {
        const string sql = "SELECT Id, Name, Phone, Email, City, PackId, PackName, Notes, CreatedAt, Status FROM Orders ORDER BY CreatedAt DESC";
        using var connection = _dbConnectionFactory.CreateConnection();
        var orders = await connection.QueryAsync<OrderDto>(sql);
        return orders.ToList();
    }

    public async Task<OrderDto?> GetOrderByIdAsync(string id)
    {
        const string sql = "SELECT Id, Name, Phone, Email, City, PackId, PackName, Notes, CreatedAt, Status FROM Orders WHERE Id = @Id";
        using var connection = _dbConnectionFactory.CreateConnection();
        return await connection.QueryFirstOrDefaultAsync<OrderDto>(sql, new { Id = id });
    }

    public async Task<bool> UpdateOrderStatusAsync(string id, string status)
    {
        const string sql = "UPDATE Orders SET Status = @Status WHERE Id = @Id";
        using var connection = _dbConnectionFactory.CreateConnection();
        var rows = await connection.ExecuteAsync(sql, new { Id = id, Status = status });
        
        if (rows > 0)
        {
            _logger.LogInformation("Order {OrderId} status updated to {Status}", id, status);
            return true;
        }
        
        return false;
    }

    private static string GetPackName(string packId)
    {
        return packId.ToLowerInvariant() switch
        {
            "basic" => "Basic Pack",
            "professional" => "Professional Pack",
            "enterprise" => "Enterprise Pack",
            _ => "Unknown Pack"
        };
    }
}
