using System.Data;

namespace ArkPedia.Api.Services.Interfaces;

public interface IDbConnectionFactory
{
    IDbConnection CreateConnection();
}
