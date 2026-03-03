using System.Data;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.Data.SqlClient;
using Microsoft.IdentityModel.Tokens;
using ArkPedia.Api.DTOs;
using ArkPedia.Api.Services.Interfaces;


namespace ArkPedia.Api.Services.Implementations;

public class AuthService : IAuthService
{
    private readonly IDbConnectionFactory _dbConnectionFactory;
    private readonly IConfiguration _configuration;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        IDbConnectionFactory dbConnectionFactory,
        IConfiguration configuration,
        ILogger<AuthService> logger)
    {
        _dbConnectionFactory = dbConnectionFactory;
        _configuration = configuration;
        _logger = logger;
    }

    public async Task<AuthResponseDto?> LoginAsync(LoginDto loginDto)
    {
        using var connection = _dbConnectionFactory.CreateConnection();
        if (connection.State != ConnectionState.Open) connection.Open();

        // Support login by Username or Email
        const string sql = "SELECT Id, Username, Email, PasswordHash, Role FROM AdminUsers WHERE Username = @Input OR Email = @Input";

        using var command = connection.CreateCommand();
        command.CommandText = sql;

        var inputParam = command.CreateParameter();
        inputParam.ParameterName = "@Input";
        inputParam.Value = loginDto.UsernameOrEmail;
        command.Parameters.Add(inputParam);

        using var reader = await ((System.Data.Common.DbCommand)command).ExecuteReaderAsync();

        if (!await reader.ReadAsync())
        {
            _logger.LogWarning("Login attempt failed: User not found - {Input}", loginDto.UsernameOrEmail);
            return null;
        }

        var passwordHash = reader["PasswordHash"].ToString()!;
        var role = reader["Role"].ToString()!;
        var username = reader["Username"].ToString()!;
        var email = reader["Email"] == DBNull.Value ? string.Empty : reader["Email"].ToString()!;

        // Verify password using BCrypt
        if (!BCrypt.Net.BCrypt.Verify(loginDto.Password, passwordHash))
        {
            _logger.LogWarning("Login attempt failed: Invalid password - {Input}", loginDto.UsernameOrEmail);
            return null;
        }

        // Generate JWT token
        var token = GenerateJwtToken(username, role);
        var expiresAt = DateTime.UtcNow.AddHours(24);

        _logger.LogInformation("User logged in successfully: {Username}", username);

        return new AuthResponseDto
        {
            Token = token,
            Username = username,
            Email = email,
            Role = role,
            ExpiresAt = expiresAt
        };
    }

    public async Task<bool> ResetPasswordAsync(ResetPasswordDto resetPasswordDto)
    {
        _logger.LogInformation("Attempting to securely reset password for: {Input}", resetPasswordDto.UsernameOrEmail);

        using var connection = _dbConnectionFactory.CreateConnection();
        if (connection.State != ConnectionState.Open) connection.Open();

        // 1. Find User and get current hash
        const string findSql = "SELECT PasswordHash FROM AdminUsers WHERE Username = @Input OR Email = @Input";
        using var findCmd = connection.CreateCommand();
        findCmd.CommandText = findSql;
        var p = findCmd.CreateParameter();
        p.ParameterName = "@Input";
        p.Value = resetPasswordDto.UsernameOrEmail;
        findCmd.Parameters.Add(p);

        var existingHash = await ((System.Data.Common.DbCommand)findCmd).ExecuteScalarAsync() as string;
        if (string.IsNullOrEmpty(existingHash))
        {
            _logger.LogWarning("Reset failed: User not found - {Input}", resetPasswordDto.UsernameOrEmail);
            return false;
        }

        // 2. Verify Old Password
        if (!BCrypt.Net.BCrypt.Verify(resetPasswordDto.OldPassword, existingHash))
        {
            _logger.LogWarning("Reset failed: Old password mismatch - {Input}", resetPasswordDto.UsernameOrEmail);
            return false;
        }

        // 3. Hash the new password
        var newHash = BCrypt.Net.BCrypt.HashPassword(resetPasswordDto.NewPassword);

        // 4. Update the database
        const string updateSql = "UPDATE AdminUsers SET PasswordHash = @NewHash WHERE Username = @Input OR Email = @Input";

        using var updateCmd = connection.CreateCommand();
        updateCmd.CommandText = updateSql;

        var hashParam = updateCmd.CreateParameter();
        hashParam.ParameterName = "@NewHash";
        hashParam.Value = newHash;
        updateCmd.Parameters.Add(hashParam);

        var inputParam = updateCmd.CreateParameter();
        inputParam.ParameterName = "@Input";
        inputParam.Value = resetPasswordDto.UsernameOrEmail;
        updateCmd.Parameters.Add(inputParam);

        var rowsAffected = await ((System.Data.Common.DbCommand)updateCmd).ExecuteNonQueryAsync();

        if (rowsAffected > 0)
        {
            _logger.LogInformation("Successfully reset password for: {Input}", resetPasswordDto.UsernameOrEmail);
            return true;
        }

        return false;
    }

    public string GenerateJwtToken(string username, string role)
    {
        var jwtSettings = _configuration.GetSection("JwtSettings");
        var secretKey = jwtSettings["SecretKey"] ?? "SUPER_SECRET_KEY_FOR_JWT_DEVELOPMENT_ONLY_32_CHARS";
        var issuer = jwtSettings["Issuer"] ?? "ArkPediaApi";
        var audience = jwtSettings["Audience"] ?? "ArkPediaClient";

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var claims = new[]
        {
            new Claim(ClaimTypes.Name, username),
            new Claim(ClaimTypes.Role, role),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(24),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public async Task<bool> UpdateAccountAsync(UpdateAccountDto updateDto)
    {
        _logger.LogInformation("Updating account for: {Username}", updateDto.CurrentUsername);

        using var connection = _dbConnectionFactory.CreateConnection();
        if (connection.State != ConnectionState.Open) connection.Open();

        // 1. Verify User and Current Password
        const string checkSql = "SELECT PasswordHash FROM AdminUsers WHERE Username = @Username";
        using var checkCmd = connection.CreateCommand();
        checkCmd.CommandText = checkSql;
        var p = checkCmd.CreateParameter();
        p.ParameterName = "@Username";
        p.Value = updateDto.CurrentUsername;
        checkCmd.Parameters.Add(p);

        var existingHash = await ((System.Data.Common.DbCommand)checkCmd).ExecuteScalarAsync() as string;
        if (string.IsNullOrEmpty(existingHash))
        {
            _logger.LogWarning("Account update failed: User not found - {Username}", updateDto.CurrentUsername);
            return false;
        }

        if (!BCrypt.Net.BCrypt.Verify(updateDto.CurrentPassword, existingHash))
        {
            _logger.LogWarning("Account update failed: Password mismatch - {Username}", updateDto.CurrentUsername);
            return false;
        }

        // 2. Prepare Updates
        string passwordHashToUse = existingHash;
        if (!string.IsNullOrEmpty(updateDto.NewPassword))
        {
            passwordHashToUse = BCrypt.Net.BCrypt.HashPassword(updateDto.NewPassword);
        }

        // 3. Update Database
        const string updateSql = @"
            UPDATE AdminUsers 
            SET Username = @NewUsername, 
                Email = @Email, 
                PasswordHash = @NewHash 
            WHERE Username = @CurrentUsername";

        using var updateCmd = connection.CreateCommand();
        updateCmd.CommandText = updateSql;

        var currentUsernameParam = updateCmd.CreateParameter();
        currentUsernameParam.ParameterName = "@CurrentUsername";
        currentUsernameParam.Value = updateDto.CurrentUsername;
        updateCmd.Parameters.Add(currentUsernameParam);

        var newUsernameParam = updateCmd.CreateParameter();
        newUsernameParam.ParameterName = "@NewUsername";
        newUsernameParam.Value = updateDto.NewUsername;
        updateCmd.Parameters.Add(newUsernameParam);

        var emailParam = updateCmd.CreateParameter();
        emailParam.ParameterName = "@Email";
        emailParam.Value = updateDto.Email;
        updateCmd.Parameters.Add(emailParam);

        var hashParam = updateCmd.CreateParameter();
        hashParam.ParameterName = "@NewHash";
        hashParam.Value = passwordHashToUse;
        updateCmd.Parameters.Add(hashParam);

        var rowsAffected = await ((System.Data.Common.DbCommand)updateCmd).ExecuteNonQueryAsync();

        if (rowsAffected > 0)
        {
            _logger.LogInformation("Successfully updated account for: {Username} to {NewUsername}", 
                updateDto.CurrentUsername, updateDto.NewUsername);
            return true;
        }

        return false;
    }
}
