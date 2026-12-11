// One building: its floors and units. The API checks that the user may see it (403 otherwise).
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeftIcon, DoorIcon, HomeIcon, LayersIcon, MapPinIcon } from "@/components/icons";
import { HeroSkeleton, StatsSkeleton } from "@/components/skeletons";
import { AccessDenied, ApiUnavailable } from "@/components/states";
import { getBuilding, getMe } from "@/lib/api";
import type { Unit, UnitType } from "@/lib/types";

export const metadata = { title: "Building" };

export default function BuildingPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div className="space-y-8">
      <Link
        href="/buildings"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900"
      >
        <ArrowLeftIcon className="size-4" />
        All buildings
      </Link>
      <Suspense
        fallback={
          <div className="space-y-8">
            <HeroSkeleton />
            <StatsSkeleton />
          </div>
        }
      >
        <BuildingDetailView params={params} />
      </Suspense>
    </div>
  );
}

// Colour per unit type: [background and text, outline]
const UNIT_STYLE: Record<UnitType, [string, string]> = {
  Apartment: ["bg-indigo-50 text-indigo-700", "ring-indigo-200"],
  Commercial: ["bg-amber-50 text-amber-800", "ring-amber-200"],
  Storage: ["bg-slate-100 text-slate-700", "ring-slate-200"],
  Parking: ["bg-sky-50 text-sky-700", "ring-sky-200"],
};

const area = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });

async function BuildingDetailView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [building, me] = await Promise.all([getBuilding(id), getMe()]);

  if (!building.ok) {
    if (building.status === 404) notFound();
    if (building.status === 403) return <AccessDenied />;
    return <ApiUnavailable status={building.status} />;
  }

  const b = building.data;
  const myUnitIds = new Set(me.ok ? me.data.roles.map((r) => r.unitId).filter(Boolean) : []);
  const units = b.floors.flatMap((f) => f.units);
  const totalArea = units.reduce((sum, u) => sum + u.areaM2, 0);

  const stats = [
    { label: "Floors", value: String(b.floors.length), icon: LayersIcon },
    { label: "Units", value: String(units.length), icon: DoorIcon },
    { label: "Total area", value: `${area.format(totalArea)} m²`, icon: HomeIcon },
  ];

  return (
    <div className="space-y-8">
      <header className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900">{b.name}</h1>
        <p className="mt-2 flex items-center gap-1.5 text-slate-500">
          <MapPinIcon className="size-4" />
          {b.address}
        </p>
        <dl className="mt-6 grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
              <span className="grid size-10 place-items-center rounded-lg bg-white text-indigo-600 ring-1 ring-slate-200">
                <Icon className="size-5" />
              </span>
              <div>
                <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{label}</dt>
                <dd className="text-lg font-semibold text-slate-900">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </header>

      {b.floors.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
          This building has no floors yet.
        </p>
      ) : (
        <div className="space-y-6">
          {b.floors.map((floor) => (
            <section key={floor.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-lg font-semibold text-slate-900">{floor.label}</h2>
                <p className="text-sm text-slate-500">
                  Level {floor.level} · {floor.units.length} {floor.units.length === 1 ? "unit" : "units"}
                </p>
              </div>
              {floor.units.length === 0 ? (
                <p className="mt-4 text-sm text-slate-500">No units on this floor yet.</p>
              ) : (
                <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                  {floor.units.map((unit) => (
                    <UnitTile key={unit.id} unit={unit} isMine={myUnitIds.has(unit.id)} />
                  ))}
                </ul>
              )}
            </section>
          ))}
          <Legend />
        </div>
      )}
    </div>
  );
}

function UnitTile({ unit, isMine }: { unit: Unit; isMine: boolean }) {
  const [colours, outline] = UNIT_STYLE[unit.type] ?? UNIT_STYLE.Storage;
  return (
    <li className={`relative rounded-xl p-4 ${colours} ${isMine ? "ring-2 ring-emerald-500" : `ring-1 ${outline}`}`}>
      {isMine && (
        <span className="absolute -top-2.5 right-3 rounded-full bg-emerald-500 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
          Your home
        </span>
      )}
      <p className="text-xl font-semibold">{unit.number}</p>
      <p className="mt-1 text-xs font-medium opacity-80">{unit.type}</p>
      <p className="mt-3 text-xs opacity-70">
        {area.format(unit.areaM2)} m² · {unit.rooms} {unit.rooms === 1 ? "room" : "rooms"}
      </p>
    </li>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
      {(Object.keys(UNIT_STYLE) as UnitType[]).map((type) => (
        <span key={type} className="inline-flex items-center gap-1.5">
          <span className={`size-3 rounded ring-1 ${UNIT_STYLE[type].join(" ")}`} />
          {type}
        </span>
      ))}
    </div>
  );
}
