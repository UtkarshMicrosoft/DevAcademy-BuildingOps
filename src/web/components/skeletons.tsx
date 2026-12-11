// Grey placeholders shown while data streams in from the API.

function Block({ className }: { className: string }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/70 ${className}`} />;
}

export function UserChipSkeleton() {
  return (
    <div className="flex items-center gap-3">
      <Block className="h-4 w-24" />
      <Block className="size-9 rounded-full" />
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-8">
      <Block className="h-4 w-32" />
      <Block className="mt-4 h-8 w-72" />
      <Block className="mt-4 h-4 w-96 max-w-full" />
    </div>
  );
}

export function CardGridSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <Block className="h-28 rounded-none" />
          <div className="space-y-3 p-5">
            <Block className="h-5 w-40" />
            <Block className="h-4 w-56" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function StatsSkeleton() {
  return (
    <div className="grid gap-5 sm:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="rounded-2xl border border-slate-200 bg-white p-6">
          <Block className="h-4 w-24" />
          <Block className="mt-4 h-8 w-16" />
        </div>
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="space-y-8">
      <HeroSkeleton />
      <CardGridSkeleton />
    </div>
  );
}
