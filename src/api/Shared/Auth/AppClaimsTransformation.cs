using System.Security.Claims;
using Api.Modules.Identity;
using Api.Shared.Persistence;
using Microsoft.AspNetCore.Authentication;
using Microsoft.EntityFrameworkCore;
using Microsoft.Identity.Web;

namespace Api.Shared.Auth;

// Runs after the Entra token is validated, on every request.
// Entra proves WHO the caller is; only OUR database decides WHAT they may do.
public sealed class AppClaimsTransformation(AppDbContext db) : IClaimsTransformation
{
    // Only this class creates an identity with this authentication type. A token cannot set it.
    private const string AppIdentityType = "BuildingOps.Database";

    public async Task<ClaimsPrincipal> TransformAsync(ClaimsPrincipal principal)
    {
        if (principal.Identity?.IsAuthenticated != true) return principal;               // not signed in
        if (principal.Identities.Any(i => i.AuthenticationType == AppIdentityType)) return principal; // already done

        // Review finding 1: never trust roles or app claims that arrive inside the token
        var result = WithoutPrivilegeClaims(principal);

        var objectId = result.GetObjectId();                     // Entra's permanent user id ("oid")
        if (objectId is null) return result;

        var account = await FindByObjectIdAsync(objectId);        // returning user

        // Account links must be pre-approved and stored with EntraObjectId by an invite flow.
        // We do not auto-link by email/UPN claims because those claims are mutable.
        // Not invited or deactivated: no app claims, so every endpoint returns 403.
        if (account is null || !account.IsActive) return result;

        var appIdentity = new ClaimsIdentity(AppIdentityType);
        appIdentity.AddClaim(new Claim(AppClaims.UserAccountId, account.Id.ToString()));
        foreach (var ra in account.RoleAssignments)
        {
            appIdentity.AddClaim(new Claim(ClaimTypes.Role, ra.Role));
            if (ra.BuildingId is Guid buildingId)
                appIdentity.AddClaim(new Claim(AppClaims.BuildingScope, $"{ra.Role}:{buildingId}"));
            if (ra.UnitId is Guid unitId)
                appIdentity.AddClaim(new Claim(AppClaims.UnitScope, unitId.ToString()));
        }

        result.AddIdentity(appIdentity);
        return result;
    }

    private Task<UserAccount?> FindByObjectIdAsync(string objectId) =>
        db.UserAccounts
            .AsNoTracking()
            .Include(a => a.RoleAssignments)
            .SingleOrDefaultAsync(a => a.EntraObjectId == objectId);

    // Copies the signed-in identity WITHOUT any role or app claims that came from the token
    private static ClaimsPrincipal WithoutPrivilegeClaims(ClaimsPrincipal principal)
    {
        var clean = new ClaimsPrincipal();
        foreach (var identity in principal.Identities)
        {
            var kept = identity.Claims.Where(c =>
                c.Type != identity.RoleClaimType &&
                c.Type != ClaimTypes.Role &&
                c.Type != "roles" &&
                c.Type != "role" &&
                c.Type != AppClaims.UserAccountId &&
                c.Type != AppClaims.BuildingScope &&
                c.Type != AppClaims.UnitScope);

            clean.AddIdentity(new ClaimsIdentity(
                kept, identity.AuthenticationType, identity.NameClaimType, identity.RoleClaimType));
        }
        return clean;
    }
}
