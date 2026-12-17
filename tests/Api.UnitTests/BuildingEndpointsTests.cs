using System.Security.Claims;
using Api.Modules.Buildings;
using Api.Shared.Auth;
using Api.Shared.Persistence;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.EntityFrameworkCore;

namespace Api.UnitTests;

public class BuildingEndpointsTests
{
    [Fact]
    public async Task GetBuildingForbidsUnauthorizedUserBeforeQueryingDatabase()
    {
        var db = CreateDbContext();
        await db.DisposeAsync();

        var user = new ClaimsPrincipal(new ClaimsIdentity(
            [new Claim(AppClaims.BuildingScope, $"{Roles.Resident}:{Guid.NewGuid()}")],
            authenticationType: "Bearer"));

        var result = await BuildingEndpoints.GetBuilding(Guid.NewGuid(), db, user, CancellationToken.None);

        Assert.IsType<ForbidHttpResult>(result.Result);
    }

    [Fact]
    public async Task GetBuildingReturnsNotFoundForAuthorizedUserWhenBuildingDoesNotExist()
    {
        await using var db = CreateDbContext();
        var user = new ClaimsPrincipal(new ClaimsIdentity(
            [new Claim(ClaimTypes.Role, Roles.Administrator)],
            authenticationType: "Bearer"));

        var result = await BuildingEndpoints.GetBuilding(Guid.NewGuid(), db, user, CancellationToken.None);

        Assert.IsType<NotFound>(result.Result);
    }

    [Theory]
    [InlineData(" A ")]
    [InlineData("  B")]
    [InlineData("   ")]
    public async Task CreateBuildingRejectsTrimmedNameShorterThanMinimumLength(string rawName)
    {
        await using var db = CreateDbContext();
        var req = new CreateBuildingRequest { Name = rawName, Address = "1 Test Street" };

        var result = await BuildingEndpoints.CreateBuilding(req, db, CancellationToken.None);

        var problem = Assert.IsType<ValidationProblem>(result.Result);
        Assert.True(problem.ProblemDetails.Errors.ContainsKey(nameof(CreateBuildingRequest.Name)));
        Assert.Empty(db.Buildings);
    }

    [Fact]
    public async Task CreateBuildingPersistsTrimmedNameWhenValid()
    {
        await using var db = CreateDbContext();
        var req = new CreateBuildingRequest { Name = "  Aurora Residence  ", Address = "  1 Test Street  " };

        var result = await BuildingEndpoints.CreateBuilding(req, db, CancellationToken.None);

        var created = Assert.IsType<Created<BuildingSummary>>(result.Result);
        Assert.Equal("Aurora Residence", created.Value?.Name);
        Assert.Equal("1 Test Street", created.Value?.Address);
        Assert.Single(db.Buildings);
    }

    private static AppDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }
}
