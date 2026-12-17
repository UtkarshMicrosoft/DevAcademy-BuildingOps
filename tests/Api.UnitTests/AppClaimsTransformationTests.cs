using System.Security.Claims;
using Api.Modules.Identity;
using Api.Shared.Auth;
using Api.Shared.Persistence;
using Microsoft.EntityFrameworkCore;

namespace Api.UnitTests;

public class AppClaimsTransformationTests
{
    [Fact]
    public async Task ProvisionedActiveAccountGetsApplicationClaims()
    {
        var objectId = Guid.NewGuid().ToString();
        await using var db = CreateDbContext();
        db.UserAccounts.Add(new UserAccount
        {
            Email = "ana@example.com",
            EntraObjectId = objectId,
            IsActive = true,
            Person = new Person { FullName = "Ana" },
            RoleAssignments = [new RoleAssignment { Role = Roles.Resident }]
        });
        await db.SaveChangesAsync();

        var sut = new AppClaimsTransformation(db);
        var transformed = await sut.TransformAsync(CreatePrincipal(objectId));

        Assert.True(transformed.HasClaim(c => c.Type == AppClaims.UserAccountId));
        Assert.Contains(transformed.Claims, c => c.Type == ClaimTypes.Role && c.Value == Roles.Resident);
    }

    [Fact]
    public async Task UnlinkedAccountDoesNotGetApplicationClaims()
    {
        await using var db = CreateDbContext();
        db.UserAccounts.Add(new UserAccount
        {
            Email = "ana@example.com",
            EntraObjectId = null,
            IsActive = true,
            Person = new Person { FullName = "Ana" },
            RoleAssignments = [new RoleAssignment { Role = Roles.Resident }]
        });
        await db.SaveChangesAsync();

        var sut = new AppClaimsTransformation(db);
        var transformed = await sut.TransformAsync(CreatePrincipal(Guid.NewGuid().ToString()));

        Assert.False(transformed.HasClaim(c => c.Type == AppClaims.UserAccountId));
        Assert.DoesNotContain(transformed.Claims, c => c.Type == ClaimTypes.Role && c.Value == Roles.Resident);
    }

    [Fact]
    public async Task InactiveAccountDoesNotGetApplicationClaims()
    {
        var objectId = Guid.NewGuid().ToString();
        await using var db = CreateDbContext();
        db.UserAccounts.Add(new UserAccount
        {
            Email = "ana@example.com",
            EntraObjectId = objectId,
            IsActive = false,
            Person = new Person { FullName = "Ana" },
            RoleAssignments = [new RoleAssignment { Role = Roles.Resident }]
        });
        await db.SaveChangesAsync();

        var sut = new AppClaimsTransformation(db);
        var transformed = await sut.TransformAsync(CreatePrincipal(objectId));

        Assert.False(transformed.HasClaim(c => c.Type == AppClaims.UserAccountId));
        Assert.DoesNotContain(transformed.Claims, c => c.Type == ClaimTypes.Role && c.Value == Roles.Resident);
    }

    private static AppDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static ClaimsPrincipal CreatePrincipal(string objectId) =>
        new(new ClaimsIdentity(
            [
                new Claim("http://schemas.microsoft.com/identity/claims/objectidentifier", objectId),
                new Claim(ClaimTypes.Role, Roles.Administrator)
            ],
            authenticationType: "Bearer"));
}
