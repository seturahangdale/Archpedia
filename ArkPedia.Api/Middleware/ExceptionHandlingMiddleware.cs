using ArkPedia.Api.DTOs.Common;
using System.Net;
using System.Text.Json;

namespace ArkPedia.Api.Middleware;

/// <summary>
/// Global exception handling middleware
/// Catches all unhandled exceptions and returns clean error responses
/// </summary>
public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception occurred: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private static Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;

        var errors = new List<string>();
        var currentException = exception;
        
        while (currentException != null)
        {
            errors.Add($"{currentException.GetType().Name}: {currentException.Message}");
            currentException = currentException.InnerException;
        }

        // Include stack trace in development
        var stackTrace = exception.StackTrace;

        var response = new
        {
            StatusCode = context.Response.StatusCode,
            Message = "An error occurred processing your request",
            Errors = errors,
            StackTrace = stackTrace
        };

        var options = new JsonSerializerOptions
        {
            PropertyNamingPolicy = JsonNamingPolicy.CamelCase
        };

        return context.Response.WriteAsJsonAsync(response, options);
    }
}
