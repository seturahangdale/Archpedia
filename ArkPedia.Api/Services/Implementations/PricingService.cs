using System.Data;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.Services.Interfaces;
using Dapper;
using Microsoft.Data.SqlClient;

namespace ArkPedia.Api.Services.Implementations;

public class PricingService : IPricingService
{
    private readonly IDbConnectionFactory _dbConnectionFactory;
    private readonly ILogger<PricingService> _logger;

    public PricingService(IDbConnectionFactory dbConnectionFactory, ILogger<PricingService> logger)
    {
        _dbConnectionFactory = dbConnectionFactory;
        _logger = logger;
    }

    public async Task<List<PricingPlanDto>> GetAllPlansAsync()
    {
        const string sql = "SELECT Id, Name, Price, Designs, Description, Features, IsPopular, CtaLabel FROM Pricing ORDER BY Price ASC";
        using var connection = _dbConnectionFactory.CreateConnection();
        var plans = await connection.QueryAsync<dynamic>(sql);
        return plans.Select(p => (PricingPlanDto)MapPricingPlan(p)).ToList();
    }

    public async Task<PricingPlanDto?> GetPlanByIdAsync(string id)
    {
        const string sql = "SELECT Id, Name, Price, Designs, Description, Features, IsPopular, CtaLabel FROM Pricing WHERE Id = @Id";
        using var connection = _dbConnectionFactory.CreateConnection();
        var plan = await connection.QueryFirstOrDefaultAsync<dynamic>(sql, new { Id = id });
        return plan != null ? MapPricingPlan(plan) : null;
    }

    public async Task<PricingPlanDto?> UpdatePlanAsync(string id, PricingPlanUpdateDto update)
    {
        const string sql = @"
            UPDATE Pricing 
            SET Price = COALESCE(@Price, Price),
                Designs = COALESCE(@Designs, Designs),
                Description = COALESCE(@Description, Description),
                Features = COALESCE(@Features, Features),
                IsPopular = COALESCE(@IsPopular, IsPopular),
                CtaLabel = COALESCE(@CtaLabel, CtaLabel)
            WHERE Id = @Id;
            SELECT Id, Name, Price, Designs, Description, Features, IsPopular, CtaLabel FROM Pricing WHERE Id = @Id;";

        var featuresString = update.Features != null ? string.Join(", ", update.Features) : null;

        using var connection = _dbConnectionFactory.CreateConnection();
        var updatedPlan = await connection.QueryFirstOrDefaultAsync<dynamic>(sql, new
        {
            Id = id,
            update.Price,
            update.Designs,
            update.Description,
            Features = featuresString,
            IsPopular = update.Popular,
            update.CtaLabel
        });

        return updatedPlan != null ? MapPricingPlan(updatedPlan) : null;
    }

    private static PricingPlanDto MapPricingPlan(dynamic p)
    {
        return new PricingPlanDto
        {
            Id = p.Id,
            Name = p.Name,
            Price = (decimal)p.Price,
            Designs = (int)p.Designs,
            Description = p.Description ?? string.Empty,
            Features = ParseFeatures(p.Features),
            Popular = (bool)p.IsPopular,
            CtaLabel = p.CtaLabel ?? "Place Order"
        };
    }

    private static List<string> ParseFeatures(object dbValue)
    {
        if (dbValue == null || string.IsNullOrWhiteSpace(dbValue.ToString()))
            return new List<string>();

        return dbValue.ToString()!.Split(',', StringSplitOptions.RemoveEmptyEntries).Select(s => s.Trim()).ToList();
    }
}
