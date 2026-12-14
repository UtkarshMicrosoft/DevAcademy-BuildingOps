using System.Security.Claims;
using Api.Shared.Auth;

namespace Api.UnitTests;

public class AccessRulesTests
{
    [Theory]
    [InlineData(Roles.BuildingManager, true)]
    [InlineData(Roles.Resident, false)]
    [InlineData(Roles.Technician, false)]
    public void ManagingBuildingRequiresManagerAssignmentForThatBuilding(
        string role,
        bool expected)
    {
        var assignedBuildingId = Guid.NewGuid();
        var otherBuildingId = Guid.NewGuid();

        var user = new ClaimsPrincipal(new ClaimsIdentity(
            [
                new Claim(
                    AppClaims.BuildingScope,
                    $"{role}:{assignedBuildingId}")
            ],
            "Test"));

        Assert.Equal(expected, user.CanManageBuilding(assignedBuildingId));
        Assert.False(user.CanManageBuilding(otherBuildingId));
    }

    [Fact]
    public void AdministratorCanManageBuildingWithoutAssignment()
    {
        var user = new ClaimsPrincipal(new ClaimsIdentity(
            [new Claim(ClaimTypes.Role, Roles.Administrator)],
            "Test"));

        Assert.True(user.CanManageBuilding(Guid.NewGuid()));
    }
}
