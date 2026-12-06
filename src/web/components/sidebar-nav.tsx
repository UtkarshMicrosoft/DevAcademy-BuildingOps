"use client";
// The main navigation. A Client Component only because it highlights the current page.
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BuildingIcon,
  HomeIcon,
  MegaphoneIcon,
  ReceiptIcon,
  UsersIcon,
  WrenchIcon,
} from "@/components/icons";

const LIVE = [
  { href: "/", label: "Overview", icon: HomeIcon },
  { href: "/buildings", label: "Buildings", icon: BuildingIcon },
];

// Modules from the roadmap, shown so the product feels complete; they become links as they ship
const SOON = [
  { label: "Residents & leases", icon: UsersIcon },
  { label: "Maintenance", icon: WrenchIcon },
  { label: "Billing", icon: ReceiptIcon },
  { label: "Announcements", icon: MegaphoneIcon },
];

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-1" aria-label="Main">
      {LIVE.map(({ href, label, icon: Icon }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
              active ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
            }`}
          >
            <Icon className={`size-5 ${active ? "text-indigo-600" : "text-slate-400"}`} />
            {label}
          </Link>
        );
      })}

      <p className="mt-6 mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">Coming soon</p>
      {SOON.map(({ label, icon: Icon }) => (
        <span
          key={label}
          aria-disabled="true"
          className="flex cursor-not-allowed items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-400"
        >
          <Icon className="size-5 text-slate-300" />
          {label}
        </span>
      ))}
    </nav>
  );
}

/** Compact version for small screens */
export function MobileNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto px-4 pb-3 lg:hidden" aria-label="Main">
      {LIVE.map(({ href, label }) => {
        const active = isActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm font-medium whitespace-nowrap ${
              active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
