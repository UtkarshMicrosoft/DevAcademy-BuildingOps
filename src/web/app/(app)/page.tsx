// Overview: the first page after sign-in.
import Link from "next/link";
import { Suspense } from "react";
import { BuildingCard } from "@/components/building-card";
import {
  ArrowRightIcon,
  BuildingIcon,
  LayersIcon,
  MegaphoneIcon,
  ReceiptIcon,
  ShieldIcon,
  WrenchIcon,
} from "@/components/icons";
import { describeAssignment, RoleBadge } from "@/components/roles";
import { CardGridSkeleton, HeroSkeleton, StatsSkeleton } from "@/components/skeletons";
import { ApiUnavailable, NoBuildings } from "@/components/states";
import { getBuildings, getMe } from "@/lib/api";

export const metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <div className="space-y-10">
      <Suspense fallback={<HeroSkeleton />}>
        <Welcome />
      </Suspense>

      <Suspense fallback={<StatsSkeleton />}>
        <Stats />
      </Suspense>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Your buildings</h2>
            <p className="text-sm text-slate-500">The buildings you can see with your current roles.</p>
          </div>
          <Link
            href="/buildings"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            View all <ArrowRightIcon className="size-4" />
          </Link>
        </div>
        <Suspense fallback={<CardGridSkeleton />}>
          <BuildingsPreview />
        </Suspense>
      </section>

      <Roadmap />
    </div>
  );
}

async function Welcome() {
  const [me, buildings] = await Promise.all([getMe(), getBuildings()]);
  if (!me.ok) return null; // AccessGate in the layout already shows the reason
  const firstName = me.data.fullName.split(" ")[0];
  const buildingList = buildings.ok ? buildings.data : [];

  return (
    <section className="relative overflow-hidden rounded-2xl bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-700 p-8 text-white shadow-lg shadow-indigo-600/20 sm:p-10">
      <div className="bg-grid-white absolute inset-0 opacity-20" />
      <div className="relative">
        <p className="text-sm font-medium text-indigo-200">Welcome back</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Hello, {firstName}</h1>
        <p className="mt-3 max-w-2xl text-indigo-100">
          Here is what you can manage today. Your access comes from the roles your administrator assigned to you.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {me.data.roles.map((assignment, i) => (
            <li
              key={`${assignment.role}-${assignment.buildingId ?? "all"}-${i}`}
              className="flex items-center gap-2 rounded-full bg-white/10 py-1 pr-3 pl-1 text-sm ring-1 ring-white/20"
            >
              <RoleBadge role={assignment.role} />
              <span className="text-indigo-50">{describeAssignment(assignment, buildingList)}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

async function Stats() {
  const [me, buildings] = await Promise.all([getMe(), getBuildings()]);
  if (!me.ok || !buildings.ok) return null;

  const floors = buildings.data.reduce((sum, b) => sum + b.floorCount, 0);
  const stats = [
    { label: "Buildings you can access", value: buildings.data.length, icon: BuildingIcon, tint: "bg-indigo-50 text-indigo-600" },
    { label: "Floors across them", value: floors, icon: LayersIcon, tint: "bg-sky-50 text-sky-600" },
    { label: "Role assignments", value: me.data.roles.length, icon: ShieldIcon, tint: "bg-emerald-50 text-emerald-600" },
  ];

  return (
    <dl className="grid gap-5 sm:grid-cols-3">
      {stats.map(({ label, value, icon: Icon, tint }) => (
        <div key={label} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <dt className="text-sm font-medium text-slate-500">{label}</dt>
            <span className={`grid size-9 place-items-center rounded-lg ${tint}`}>
              <Icon className="size-5" />
            </span>
          </div>
          <dd className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

async function BuildingsPreview() {
  const buildings = await getBuildings();
  if (!buildings.ok) return <ApiUnavailable status={buildings.status} />;
  if (buildings.data.length === 0) return <NoBuildings />;

  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {buildings.data.slice(0, 3).map((b) => (
        <BuildingCard key={b.id} building={b} />
      ))}
    </div>
  );
}

/** Static content: prerendered into the page shell, no data needed */
function Roadmap() {
  const items = [
    { title: "Live floor map", text: "See every unit's status on an interactive 2D plan.", icon: LayersIcon },
    { title: "Maintenance", text: "Report issues with photos and track work orders to done.", icon: WrenchIcon },
    { title: "Billing", text: "Meter readings, monthly charges and payments in one place.", icon: ReceiptIcon },
    { title: "Announcements", text: "Reach every resident of a building in one message.", icon: MegaphoneIcon },
  ];
  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-6 sm:p-8">
      <h2 className="text-lg font-semibold text-slate-900">Coming next</h2>
      <p className="text-sm text-slate-500">New modules arrive with the weekly releases.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ title, text, icon: Icon }) => (
          <div key={title} className="rounded-xl bg-white p-4 ring-1 ring-slate-200">
            <Icon className="size-5 text-indigo-500" />
            <p className="mt-3 text-sm font-semibold text-slate-900">{title}</p>
            <p className="mt-1 text-sm text-slate-500">{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
