using Api.Modules.Identity;
using Api.Shared.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Api.UnitTests;

public class DemoAccountProvisioningTests
{
    [Fact]
    public async Task BackfillNormalizesObjectIdsAndPreservesEmailDomainCasing()
    {
        await using var db = CreateDbContext();
        db.UserAccounts.AddRange(
            Account("radu@Example.com"),
            Account("mihai@Example.com"),
            Account("ioana@Example.com"),
            Account("ana@Example.com"));
        await db.SaveChangesAsync();

        var objectIds = Enumerable.Range(0, 4).Select(_ => Guid.NewGuid()).ToArray();
        var config = BuildConfig(new Dictionary<string, string?>
        {
            ["Seed:EmailDomain"] = "Example.com",
            ["Seed:DemoEntraObjectIds:Radu"] = objectIds[0].ToString("B").ToUpperInvariant(),
            ["Seed:DemoEntraObjectIds:Mihai"] = objectIds[1].ToString("N"),
            ["Seed:DemoEntraObjectIds:Ioana"] = objectIds[2].ToString("D").ToUpperInvariant(),
            ["Seed:DemoEntraObjectIds:Ana"] = objectIds[3].ToString("D"),
        });

        Assert.Equal(4, await DemoAccountProvisioning.ApplyConfiguredLinksAsync(db, config));
        var accounts = await db.UserAccounts.ToDictionaryAsync(a => a.Email);
        Assert.Equal(objectIds[0].ToString(), accounts["radu@Example.com"].EntraObjectId);
        Assert.Equal(objectIds[1].ToString(), accounts["mihai@Example.com"].EntraObjectId);
        Assert.Equal(objectIds[2].ToString(), accounts["ioana@Example.com"].EntraObjectId);
        Assert.Equal(objectIds[3].ToString(), accounts["ana@Example.com"].EntraObjectId);
    }

    [Fact]
    public void ConfigurationRejectsDuplicateObjectIdsInDifferentFormats()
    {
        var objectId = Guid.NewGuid();
        var config = BuildConfig(new Dictionary<string, string?>
        {
            ["Seed:DemoEntraObjectIds:Radu"] = objectId.ToString("B").ToUpperInvariant(),
            ["Seed:DemoEntraObjectIds:Mihai"] = objectId.ToString("N"),
            ["Seed:DemoEntraObjectIds:Ioana"] = Guid.NewGuid().ToString(),
            ["Seed:DemoEntraObjectIds:Ana"] = Guid.NewGuid().ToString(),
        });

        var error = Assert.Throws<InvalidOperationException>(
            () => DemoAccountProvisioning.GetConfiguredDemoObjectIds(config));

        Assert.Contains("duplicate object IDs", error.Message);
    }

    [Fact]
    public async Task BackfillRefusesToOverwriteDifferentExistingLink()
    {
        await using var db = CreateDbContext();
        db.UserAccounts.AddRange(
            Account("radu@example.com", entraObjectId: Guid.NewGuid().ToString()),
            Account("mihai@example.com"),
            Account("ioana@example.com"),
            Account("ana@example.com"));
        await db.SaveChangesAsync();

        var config = BuildConfig(new Dictionary<string, string?>
        {
            ["Seed:EmailDomain"] = "example.com",
            ["Seed:DemoEntraObjectIds:Radu"] = Guid.NewGuid().ToString(),
            ["Seed:DemoEntraObjectIds:Mihai"] = Guid.NewGuid().ToString(),
            ["Seed:DemoEntraObjectIds:Ioana"] = Guid.NewGuid().ToString(),
            ["Seed:DemoEntraObjectIds:Ana"] = Guid.NewGuid().ToString(),
        });

        var error = await Assert.ThrowsAsync<InvalidOperationException>(
            () => DemoAccountProvisioning.ApplyConfiguredLinksAsync(db, config));

        Assert.Contains("Refusing to overwrite existing link", error.Message);

        var unlinked = await db.UserAccounts
            .Where(a => a.Email != "radu@example.com")
            .ToListAsync();
        Assert.All(unlinked, a => Assert.Null(a.EntraObjectId));
    }

    [Fact]
    public async Task BackfillIsIdempotentWhenLinksAlreadyMatch()
    {
        var ids = Enumerable.Range(0, 4).Select(_ => Guid.NewGuid().ToString()).ToArray();
        await using var db = CreateDbContext();
        db.UserAccounts.AddRange(
            Account("radu@example.com", entraObjectId: ids[0]),
            Account("mihai@example.com", entraObjectId: ids[1]),
            Account("ioana@example.com", entraObjectId: ids[2]),
            Account("ana@example.com", entraObjectId: ids[3]));
        await db.SaveChangesAsync();

        var config = BuildConfig(new Dictionary<string, string?>
        {
            ["Seed:EmailDomain"] = "example.com",
            ["Seed:DemoEntraObjectIds:Radu"] = ids[0],
            ["Seed:DemoEntraObjectIds:Mihai"] = ids[1],
            ["Seed:DemoEntraObjectIds:Ioana"] = ids[2],
            ["Seed:DemoEntraObjectIds:Ana"] = ids[3],
        });

        Assert.Equal(0, await DemoAccountProvisioning.ApplyConfiguredLinksAsync(db, config));
    }

    private static IConfiguration BuildConfig(Dictionary<string, string?> values) =>
        new ConfigurationBuilder().AddInMemoryCollection(values).Build();

    private static AppDbContext CreateDbContext()
    {
        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        return new AppDbContext(options);
    }

    private static UserAccount Account(string email, string? entraObjectId = null) =>
        new()
        {
            Email = email,
            EntraObjectId = entraObjectId,
            Person = new Person { FullName = email.Split('@')[0] }
        };
}
