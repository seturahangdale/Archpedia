using Microsoft.AspNetCore.Mvc;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.DTOs.Common;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Controllers;

/// <summary>
/// Orders API - Public submission endpoint
/// </summary>
[ApiController]
[Route("api/[controller]")]
public class OrdersController : ControllerBase
{
    private readonly IOrderService _orderService;
    private readonly ILogger<OrdersController> _logger;

    public OrdersController(IOrderService orderService, ILogger<OrdersController> logger)
    {
        _orderService = orderService;
        _logger = logger;
    }

    /// <summary>
    /// Submit new order
    /// </summary>
    [HttpPost]
    [ProducesResponseType(typeof(ApiResponse<OrderDto>), 201)]
    [ProducesResponseType(400)]
    public async Task<IActionResult> CreateOrder([FromBody] OrderCreateDto order)
    {
        _logger.LogInformation("Creating new order for: {CustomerName}", order.Name);
        
        var created = await _orderService.CreateOrderAsync(order);
        
        return Ok(new ApiResponse<OrderDto>
        {
            Success = true,
            Message = "Order submitted successfully",
            Data = created
        });
    }
}
