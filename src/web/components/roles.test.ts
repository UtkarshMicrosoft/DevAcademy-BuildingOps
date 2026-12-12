import { describe, expect, it } from "vitest";
import { primaryRole } from "./roles";

describe("primaryRole", () => {
  it("shows Administrator before any other role", () => {
    expect(
      primaryRole([
        { role: "Resident", buildingId: "b1", unitId: "u1" },
        { role: "Administrator", buildingId: null, unitId: null },
      ]),
    ).toBe("Administrator");
  });

  it("returns null when the user has no roles", () => {
    expect(primaryRole([])).toBeNull();
  });
});