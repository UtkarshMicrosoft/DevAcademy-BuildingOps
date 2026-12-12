using Api.Shared.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Api.IntegrationTests;

internal static class TestDatabase
{
    public static AppDbContext CreateContext()
    {
        var connectionString =
            Environment.GetEnvironmentVariable("TEST_DATABASE");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "Set TEST_DATABASE to the connection string of a disposable PostgreSQL database.");
        }

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseNpgsql(connectionString)
            .Options;

        return new AppDbContext(options);
    }
}
