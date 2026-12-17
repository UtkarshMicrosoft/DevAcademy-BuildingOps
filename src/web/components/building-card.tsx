import Link from "next/link";
import { ArrowRightIcon, LayersIcon, MapPinIcon } from "@/components/icons";
import type { BuildingSummary } from "@/lib/types";

// A stable colour per building, so the same building always looks the same
const GRADIENTS = [
  "from-indigo-500 via-violet-500 to-fuchsia-500",
  "from-sky-500 via-cyan-500 to-teal-400",
  "from-amber-400 via-orange-500 to-rose-500",
  "from-emerald-500 via-teal-500 to-cyan-500",
];

function gradientFor(id: string) {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return GRADIENTS[hash % GRADIENTS.length];
}

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}

export function BuildingCard({ building }: { building: BuildingSummary }) {
  return (
    <Link
      href={`/buildings/${building.id}`}
      className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-500/10"
    >
      <div className={`relative h-28 bg-linear-to-br ${gradientFor(building.id)}`}>
        <div className="bg-windows absolute inset-0 opacity-30" />
        <span className="absolute bottom-4 left-5 grid size-12 place-items-center rounded-xl bg-white/90 text-lg font-bold text-slate-800 shadow-sm">
          {initials(building.name)}
        </span>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold text-slate-900">{building.name}</h3>
          <ArrowRightIcon className="size-5 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
        </div>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-500">
          <MapPinIcon className="size-4 shrink-0" />
          {building.address}
        </p>
        <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          <LayersIcon className="size-3.5" />
          {building.floorCount} {building.floorCount === 1 ? "floor" : "floors"}
        </p>
      </div>
    </Link>
  );
}
