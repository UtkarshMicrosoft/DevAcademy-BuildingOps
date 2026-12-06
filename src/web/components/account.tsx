// Server Components that need the signed-in user. Always render them inside <Suspense>.
import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getMe } from "@/lib/api";
import { primaryRole, roleLabel } from "@/components/roles";
import { SignOutButton } from "@/components/sign-out-button";
import { ApiUnavailable, NotInvited } from "@/components/states";

/**
 * Shows the page only to invited users.
 * 401 -> the session is gone or expired: sign in again
 * 403 -> signed in with Entra, but not invited in our database
 */
export async function AccessGate({ children }: { children: ReactNode }) {
  const me = await getMe();
  if (me.ok) return <>{children}</>;
  if (me.status === 401) redirect("/signin?reason=expired");
  if (me.status === 403) return <NotInvited />;
  return <ApiUnavailable status={me.status} />;
}

function initialsOf(name: string) {
  const parts = name.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts.length > 1 ? parts[parts.length - 1]![0] : "")).toUpperCase() || "?";
}

/** Name, main role and the sign-out button in the top bar. */
export async function UserChip() {
  const me = await getMe();
  if (!me.ok) return <SignOutButton />;

  const role = primaryRole(me.data.roles);
  return (
    <div className="flex items-center gap-2 sm:gap-4">
      <div className="hidden text-right sm:block">
        <p className="text-sm font-semibold text-slate-900">{me.data.fullName}</p>
        <p className="text-xs text-slate-500">{role ? roleLabel(role) : me.data.email}</p>
      </div>
      <span
        className="grid size-9 place-items-center rounded-full bg-linear-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white ring-2 ring-white"
        title={me.data.email}
      >
        {initialsOf(me.data.fullName)}
      </span>
      <span className="hidden h-6 w-px bg-slate-200 sm:block" />
      <SignOutButton />
    </div>
  );
}
