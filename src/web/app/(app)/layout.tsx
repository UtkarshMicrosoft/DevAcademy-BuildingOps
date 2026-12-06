// The signed-in area: sidebar, top bar and the access check around every page.
import { Suspense, type ReactNode } from "react";
import { Brand } from "@/components/brand";
import { AccessGate, UserChip } from "@/components/account";
import { MobileNav, SidebarNav } from "@/components/sidebar-nav";
import { PageSkeleton, UserChipSkeleton } from "@/components/skeletons";

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white px-4 py-6 lg:flex">
        <div className="px-2">
          <Brand />
        </div>
        <div className="mt-8 flex-1">
          <Suspense fallback={null}>
            <SidebarNav />
          </Suspense>
        </div>
        <p className="px-3 text-xs text-slate-400">DevAcademy 2026–2027 · Building Operations Platform</p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-8">
            <div className="lg:hidden">
              <Brand />
            </div>
            <p className="hidden text-sm text-slate-500 lg:block">Building Operations Platform</p>
            <Suspense fallback={<UserChipSkeleton />}>
              <UserChip />
            </Suspense>
          </div>
          <Suspense fallback={null}>
            <MobileNav />
          </Suspense>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
          <Suspense fallback={<PageSkeleton />}>
            <AccessGate>{children}</AccessGate>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
