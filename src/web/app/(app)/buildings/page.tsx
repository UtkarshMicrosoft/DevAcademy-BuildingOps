// All buildings the signed-in user may see. The API filters them by role.
import { Suspense } from "react";
import { BuildingCard } from "@/components/building-card";
import { CardGridSkeleton } from "@/components/skeletons";
import { ApiUnavailable, NoBuildings } from "@/components/states";
import { getBuildings } from "@/lib/api";

export const metadata = { title: "Buildings" };

export default function BuildingsPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium text-indigo-600">Portfolio</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">Buildings</h1>
        <p className="mt-2 text-slate-500">Open a building to see its floors and units.</p>
      </header>
      <Suspense fallback={<CardGridSkeleton count={6} />}>
        <BuildingList />
      </Suspense>
    </div>
  );
}

async function BuildingList() {
  const buildings = await getBuildings();
  if (!buildings.ok) return <ApiUnavailable status={buildings.status} />;
  if (buildings.data.length === 0) return <NoBuildings />;

  return (
    <>
      <p className="text-sm text-slate-500">
        {buildings.data.length} {buildings.data.length === 1 ? "building" : "buildings"}
      </p>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {buildings.data.map((b) => (
          <BuildingCard key={b.id} building={b} />
        ))}
      </div>
    </>
  );
}
