using System.Data;
using Microsoft.Data.SqlClient;
using ArkPedia.Api.Services.Interfaces;

namespace ArkPedia.Api.Services.Implementations;

/// <summary>
/// Database connection factory - creates SQL Server connections
/// 
/// IMPORTANT: Database connection string configuration
/// - Connection string is read from appsettings.json: ConnectionStrings:DefaultConnection
/// - To change database before deployment, update appsettings.json or appsettings.Development.json
/// - NEVER hardcode connection strings in code
/// - For production, use environment variables or Azure Key Vault for sensitive credentials
/// </summary>
public class DbConnectionFactory : IDbConnectionFactory
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<DbConnectionFactory> _logger;
    private readonly string _connectionString;

    public DbConnectionFactory(IConfiguration configuration, ILogger<DbConnectionFactory> logger)
    {
        _configuration = configuration;
        _logger = logger;
        
        // Read connection string from configuration (appsettings.json)
        _connectionString = _configuration.GetConnectionString("DefaultConnection") 
                            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");
    }

    public IDbConnection CreateConnection()
    {
        return new SqlConnection(_connectionString);
    }
}
