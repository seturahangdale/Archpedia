using ArkPedia.Api.DTOs;

namespace ArkPedia.Api.Services.Interfaces;

/// <summary>
/// Service interface for order operations
/// </summary>
public interface IOrderService
{
    Task<OrderDto> CreateOrderAsync(OrderCreateDto order);
    Task<List<OrderDto>> GetAllOrdersAsync();
    Task<OrderDto?> GetOrderByIdAsync(string id);
    Task<bool> UpdateOrderStatusAsync(string id, string status);
}
