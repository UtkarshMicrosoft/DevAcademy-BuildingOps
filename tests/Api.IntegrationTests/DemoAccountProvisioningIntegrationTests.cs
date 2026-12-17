using Api.Modules.Identity;
using Api.Shared.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Api.IntegrationTests;

public class DemoAccountProvisioningIntegrationTests
{
    [Fact]
    public async Task ConcurrentBackfillsWithDifferentIdsDoNotOverwriteCommittedLinks()
    {
        var domain = $"{Guid.NewGuid():N}.example.test";
        var emails = new[] { $"radu@{domain}", $"mihai@{domain}", $"ioana@{domain}", $"ana@{domain}" };

        await using (var setupDb = TestDatabase.CreateContext())
        {
            setupDb.UserAccounts.AddRange(emails.Select(email => new UserAccount
            {
                Email = email,
                Person = new Person { FullName = email.Split('@')[0] }
            }));
            await setupDb.SaveChangesAsync();
        }

        try
        {
            var idsA = Enumerable.Range(0, 4).Select(_ => Guid.NewGuid().ToString()).ToArray();
            var idsB = Enumerable.Range(0, 4).Select(_ => Guid.NewGuid().ToString()).ToArray();

            var configA = BuildConfig(domain, idsA);
            var configB = BuildConfig(domain, idsB);

            using var startGate = new ManualResetEventSlim(false);

            async Task<(bool Succeeded, int Changed, Exception? Error, string[] Ids)> RunBackfillAsync(
                IConfiguration config, string[] ids)
            {
                await using var db = TestDatabase.CreateContext();
                startGate.Wait();
                try
                {
                    var changed = await DemoAccountProvisioning.ApplyConfiguredLinksAsync(db, config);
                    return (true, changed, null, ids);
                }
                catch (Exception ex)
                {
                    return (false, 0, ex, ids);
                }
            }

            var taskA = Task.Run(() => RunBackfillAsync(configA, idsA));
            var taskB = Task.Run(() => RunBackfillAsync(configB, idsB));
            startGate.Set();

            var results = await Task.WhenAll(taskA, taskB);

            var winner = Assert.Single(results, r => r.Succeeded);
            var loser = Assert.Single(results, r => !r.Succeeded);

            Assert.Equal(4, winner.Changed);
            var error = Assert.IsType<InvalidOperationException>(loser.Error);
            Assert.Contains("Refusing to overwrite existing link", error.Message);

            await using var verifyDb = TestDatabase.CreateContext();
            var accounts = await verifyDb.UserAccounts
                .AsNoTracking()
                .Where(a => emails.Contains(a.Email))
                .ToDictionaryAsync(a => a.Email);

            Assert.Equal(winner.Ids[0], accounts[$"radu@{domain}"].EntraObjectId);
            Assert.Equal(winner.Ids[1], accounts[$"mihai@{domain}"].EntraObjectId);
            Assert.Equal(winner.Ids[2], accounts[$"ioana@{domain}"].EntraObjectId);
            Assert.Equal(winner.Ids[3], accounts[$"ana@{domain}"].EntraObjectId);

            // Re-running with the winning configuration is idempotent.
            var winningConfig = ReferenceEquals(winner.Ids, idsA) ? configA : configB;
            Assert.Equal(0, await DemoAccountProvisioning.ApplyConfiguredLinksAsync(verifyDb, winningConfig));
        }
        finally
        {
            await using var cleanupDb = TestDatabase.CreateContext();
            var accountIds = await cleanupDb.UserAccounts
                .Where(a => emails.Contains(a.Email))
                .Select(a => new { a.Id, a.PersonId })
                .ToListAsync();
            var userAccountIds = accountIds.Select(x => x.Id).ToArray();
            var personIds = accountIds.Select(x => x.PersonId).ToArray();

            await cleanupDb.UserAccounts.Where(a => userAccountIds.Contains(a.Id)).ExecuteDeleteAsync();
            await cleanupDb.Persons.Where(p => personIds.Contains(p.Id)).ExecuteDeleteAsync();
        }
    }

    private static IConfiguration BuildConfig(string domain, string[] ids) =>
        new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["Seed:EmailDomain"] = domain,
                ["Seed:DemoEntraObjectIds:Radu"] = ids[0],
                ["Seed:DemoEntraObjectIds:Mihai"] = ids[1],
                ["Seed:DemoEntraObjectIds:Ioana"] = ids[2],
                ["Seed:DemoEntraObjectIds:Ana"] = ids[3],
            })
            .Build();
}
