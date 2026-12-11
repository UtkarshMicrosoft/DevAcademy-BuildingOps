import type { BuildingSummary, RoleAssignment, RoleName } from "@/lib/types";

const ROLE_STYLE: Record<RoleName, { label: string; className: string }> = {
  Administrator: { label: "Administrator", className: "bg-violet-50 text-violet-700 ring-violet-600/20" },
  BuildingManager: { label: "Building manager", className: "bg-indigo-50 text-indigo-700 ring-indigo-600/20" },
  Technician: { label: "Technician", className: "bg-amber-50 text-amber-800 ring-amber-600/20" },
  Resident: { label: "Resident", className: "bg-emerald-50 text-emerald-700 ring-emerald-600/20" },
};

export function roleLabel(role: RoleName): string {
  return ROLE_STYLE[role]?.label ?? role;
}

export function RoleBadge({ role }: { role: RoleName }) {
  const style = ROLE_STYLE[role] ?? { label: role, className: "bg-slate-50 text-slate-700 ring-slate-600/20" };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style.className}`}>
      {style.label}
    </span>
  );
}

/** "Building manager · Aurora Residence", "Administrator · All buildings" */
export function describeAssignment(assignment: RoleAssignment, buildings: BuildingSummary[]): string {
  if (!assignment.buildingId) return "All buildings";
  const building = buildings.find((b) => b.id === assignment.buildingId);
  return building?.name ?? "A building";
}

/** The most important role, shown next to the user's name */
export function primaryRole(roles: RoleAssignment[]): RoleName | null {
  const order: RoleName[] = ["Administrator", "BuildingManager", "Technician", "Resident"];
  return order.find((r) => roles.some((a) => a.role === r)) ?? null;
}
