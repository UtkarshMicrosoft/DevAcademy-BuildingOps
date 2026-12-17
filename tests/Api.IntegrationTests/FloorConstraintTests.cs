using Api.Modules.Buildings;
using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace Api.IntegrationTests;

public class FloorConstraintTests
{
    [Fact]
    public async Task BuildingCannotHaveTwoFloorsWithSameLevel()
    {
        await using var db = TestDatabase.CreateContext();
        await using var transaction =
            await db.Database.BeginTransactionAsync();

        var building = new Building
        {
            Name = $"Test {Guid.NewGuid()}",
            Address = "1 Test Street"
        };

        building.Floors.Add(new Floor { Level = 1, Label = "First" });
        building.Floors.Add(new Floor { Level = 1, Label = "Duplicate" });

        db.Buildings.Add(building);

        var error = await Assert.ThrowsAsync<DbUpdateException>(
            () => db.SaveChangesAsync());

        var postgres = Assert.IsType<PostgresException>(
            error.InnerException);

        Assert.Equal(PostgresErrorCodes.UniqueViolation, postgres.SqlState);
        Assert.Equal("IX_Floors_BuildingId_Level", postgres.ConstraintName);
    }
}
