import Link from "next/link";
import { BuildingIcon } from "@/components/icons";

/** The BuildingOps logo and name. */
export function Brand({ inverted = false, href = "/" }: { inverted?: boolean; href?: string }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5" aria-label="BuildingOps home">
      <span
        className={
          inverted
            ? "grid size-9 place-items-center rounded-xl bg-white/15 text-white ring-1 ring-white/25"
            : "grid size-9 place-items-center rounded-xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-sm shadow-indigo-500/30"
        }
      >
        <BuildingIcon className="size-5" />
      </span>
      <span className={`text-lg font-semibold tracking-tight ${inverted ? "text-white" : "text-slate-900"}`}>
        Building<span className={inverted ? "text-indigo-200" : "text-indigo-600"}>Ops</span>
      </span>
    </Link>
  );
}
