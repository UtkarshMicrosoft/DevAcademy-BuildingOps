// Full-width messages for the situations a user can end up in.
import Link from "next/link";
import type { ReactNode } from "react";
import { AlertIcon, ArrowLeftIcon, LockIcon, PlugIcon, BuildingIcon } from "@/components/icons";
import { SignOutButton } from "@/components/sign-out-button";

function Panel({
  icon,
  tone,
  title,
  children,
  actions,
}: {
  icon: ReactNode;
  tone: "amber" | "rose" | "slate" | "indigo";
  title: string;
  children: ReactNode;
  actions?: ReactNode;
}) {
  const toneClass = {
    amber: "bg-amber-50 text-amber-600 ring-amber-100",
    rose: "bg-rose-50 text-rose-600 ring-rose-100",
    slate: "bg-slate-100 text-slate-500 ring-slate-200",
    indigo: "bg-indigo-50 text-indigo-600 ring-indigo-100",
  }[tone];

  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white px-8 py-12 text-center shadow-sm">
      <div className={`mx-auto grid size-14 place-items-center rounded-2xl ring-8 ${toneClass}`}>{icon}</div>
      <h2 className="mt-6 text-xl font-semibold text-slate-900">{title}</h2>
      <div className="mt-3 text-sm leading-6 text-slate-600">{children}</div>
      {actions && <div className="mt-8 flex flex-wrap items-center justify-center gap-3">{actions}</div>}
    </div>
  );
}

/** Signed in with Entra, but there is no invited account in our database (API returned 403). */
export function NotInvited() {
  return (
    <Panel
      tone="amber"
      icon={<LockIcon className="size-6" />}
      title="Your account has not been invited yet."
      actions={<SignOutButton variant="solid" />}
    >
      You signed in successfully, but BuildingOps does not have an account for you. Accounts are created by
      invitation only. Ask your building administrator to invite the email address you signed in with, then
      sign in again.
    </Panel>
  );
}

/** The API could not be reached or returned an unexpected error. */
export function ApiUnavailable({ status }: { status: number }) {
  return (
    <Panel
      tone="rose"
      icon={<PlugIcon className="size-6" />}
      title="We can't reach BuildingOps right now."
      actions={
        <form action="/" method="get">
          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-slate-800"
          >
            Try again
          </button>
        </form>
      }
    >
      {status === 0
        ? "The API is not answering. If you are running locally, check that the API is started and that API_BASE_URL in .env.local is correct."
        : `The API returned an unexpected error (HTTP ${status}). Try again in a moment.`}
    </Panel>
  );
}

/** The user is signed in but this building is not one of theirs (API returned 403). */
export function AccessDenied() {
  return (
    <Panel
      tone="slate"
      icon={<AlertIcon className="size-6" />}
      title="You don't have access to this building."
      actions={<BackToBuildings />}
    >
      Each person sees only the buildings they are assigned to. If you think this is wrong, ask your building
      administrator.
    </Panel>
  );
}

export function NoBuildings() {
  return (
    <Panel tone="indigo" icon={<BuildingIcon className="size-6" />} title="No buildings yet">
      You are not assigned to any building yet. When an administrator adds you to a building, it will appear here.
    </Panel>
  );
}

export function BackToBuildings() {
  return (
    <Link
      href="/buildings"
      className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
    >
      <ArrowLeftIcon className="size-4" />
      All buildings
    </Link>
  );
}
