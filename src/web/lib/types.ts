// The shapes the BuildingOps API returns (camelCase JSON from ASP.NET Core).

export type RoleName = "Administrator" | "BuildingManager" | "Resident" | "Technician";

export type RoleAssignment = {
  role: RoleName;
  buildingId: string | null;
  unitId: string | null;
};

/** GET /api/v1/me */
export type Me = {
  id: string;
  fullName: string;
  email: string;
  roles: RoleAssignment[];
};

/** GET /api/v1/buildings (one item) */
export type BuildingSummary = {
  id: string;
  name: string;
  address: string;
  floorCount: number;
};

export type UnitType = "Apartment" | "Commercial" | "Storage" | "Parking";

export type Unit = {
  id: string;
  number: string;
  type: UnitType;
  areaM2: number;
  rooms: number;
};

export type Floor = {
  id: string;
  level: number;
  label: string;
  units: Unit[];
};

/** GET /api/v1/buildings/{id} */
export type BuildingDetail = {
  id: string;
  name: string;
  address: string;
  floors: Floor[];
};
