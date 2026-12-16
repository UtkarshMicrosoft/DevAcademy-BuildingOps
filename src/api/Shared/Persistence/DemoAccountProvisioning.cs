using Microsoft.EntityFrameworkCore;

namespace Api.Shared.Persistence;

public static class DemoAccountProvisioning
{
    private static readonly string[] DemoUsers = ["radu", "mihai", "ioana", "ana"];

    public static IReadOnlyDictionary<string, string> GetConfiguredDemoObjectIds(IConfiguration config)
    {
        var section = config.GetSection("Seed:DemoEntraObjectIds");
        var links = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);

        foreach (var user in DemoUsers)
        {
            var value = section[user];
            if (string.IsNullOrWhiteSpace(value)) continue;
            if (!Guid.TryParse(value, out var objectId))
                throw new InvalidOperationException(
                    $"Seed:DemoEntraObjectIds:{user} must be a valid Entra user object ID (GUID).");
            links[user] = objectId.ToString();
        }

        if (links.Count > 0 && links.Count != DemoUsers.Length)
            throw new InvalidOperationException(
                "Configure all demo Entra object IDs (radu, mihai, ioana, ana) or none.");

        var duplicates = links
            .GroupBy(kvp => kvp.Value, StringComparer.OrdinalIgnoreCase)
            .Where(g => g.Count() > 1)
            .ToList();
        if (duplicates.Count > 0)
            throw new InvalidOperationException(
                $"Seed:DemoEntraObjectIds contains duplicate object IDs: {string.Join(", ", duplicates.Select(d => d.Key))}.");

        return links;
    }

    public static async Task<int> ApplyConfiguredLinksAsync(IServiceProvider services, CancellationToken ct = default)
    {
        using var scope = services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        return await ApplyConfiguredLinksAsync(db, config, ct);
    }

    public static async Task<int> ApplyConfiguredLinksAsync(AppDbContext db, IConfiguration config, CancellationToken ct = default)
    {
        var configured = GetConfiguredDemoObjectIds(config);
        if (configured.Count == 0) return 0;

        var domain = config["Seed:EmailDomain"]
            ?? throw new InvalidOperationException("Set Seed:EmailDomain in appsettings.json");

        var linksByEmail = configured.ToDictionary(
            kvp => $"{kvp.Key}@{domain}",
            kvp => kvp.Value,
            StringComparer.OrdinalIgnoreCase);

        if (db.Database.IsRelational())
        {
            await using var transaction = db.Database.CurrentTransaction is null
                ? await db.Database.BeginTransactionAsync(ct)
                : null;

            var changed = await ApplyLinksAsync(db, linksByEmail, useConditionalUpdate: true, ct);

            if (transaction is not null)
                await transaction.CommitAsync(ct);

            return changed;
        }

        return await ApplyLinksAsync(db, linksByEmail, useConditionalUpdate: false, ct);
    }

    private static async Task<int> ApplyLinksAsync(
        AppDbContext db,
        Dictionary<string, string> linksByEmail,
        bool useConditionalUpdate,
        CancellationToken ct)
    {
        var targetEmails = linksByEmail.Keys.ToArray();
        var accountsQuery = useConditionalUpdate
            ? db.UserAccounts.AsNoTracking()
            : db.UserAccounts;
        var accounts = await accountsQuery
            .Where(a => targetEmails.Contains(a.Email))
            .OrderBy(a => a.Id)
            .ToListAsync(ct);

        var missingEmails = targetEmails.Except(accounts.Select(a => a.Email), StringComparer.OrdinalIgnoreCase).ToArray();
        if (missingEmails.Length > 0)
            throw new InvalidOperationException(
                $"Configured demo accounts not found in database: {string.Join(", ", missingEmails)}.");

        var targetIds = linksByEmail.Values.ToArray();
        var idOwnedByOtherAccount = await db.UserAccounts
            .AsNoTracking()
            .Where(a => a.EntraObjectId != null &&
                        targetIds.Contains(a.EntraObjectId) &&
                        !targetEmails.Contains(a.Email))
            .Select(a => new { a.Email, a.EntraObjectId })
            .ToListAsync(ct);
        if (idOwnedByOtherAccount.Count > 0)
        {
            var first = idOwnedByOtherAccount[0];
            throw new InvalidOperationException(
                $"Object ID {first.EntraObjectId} is already linked to {first.Email}.");
        }

        var toLink = new List<(Guid Id, string Email, string TargetObjectId, Modules.Identity.UserAccount Account)>();
        foreach (var account in accounts)
        {
            var targetObjectId = linksByEmail[account.Email];
            if (account.EntraObjectId is null)
            {
                toLink.Add((account.Id, account.Email, targetObjectId, account));
                continue;
            }

            if (!string.Equals(account.EntraObjectId, targetObjectId, StringComparison.OrdinalIgnoreCase))
                throw new InvalidOperationException(
                    $"Refusing to overwrite existing link for {account.Email}. Existing: {account.EntraObjectId}, configured: {targetObjectId}.");
        }

        if (toLink.Count == 0) return 0;

        var changed = 0;
        if (useConditionalUpdate)
        {
            foreach (var (id, email, targetObjectId, _) in toLink)
            {
                var updated = await db.UserAccounts
                    .Where(a => a.Id == id && a.EntraObjectId == null)
                    .ExecuteUpdateAsync(
                        setters => setters.SetProperty(a => a.EntraObjectId, targetObjectId),
                        ct);

                if (updated == 1)
                {
                    changed++;
                    continue;
                }

                var currentObjectId = await db.UserAccounts
                    .AsNoTracking()
                    .Where(a => a.Id == id)
                    .Select(a => a.EntraObjectId)
                    .SingleOrDefaultAsync(ct);

                if (!string.Equals(currentObjectId, targetObjectId, StringComparison.OrdinalIgnoreCase))
                    throw new InvalidOperationException(
                        $"Refusing to overwrite existing link for {email}. Existing: {currentObjectId}, configured: {targetObjectId}.");
            }

            return changed;
        }

        foreach (var (_, _, targetObjectId, account) in toLink)
        {
            account.EntraObjectId = targetObjectId;
            changed++;
        }

        await db.SaveChangesAsync(ct);
        return changed;
    }
}
