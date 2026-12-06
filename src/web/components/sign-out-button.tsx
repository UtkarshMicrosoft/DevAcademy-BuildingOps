import { signOutEverywhere } from "@/app/actions";
import { LogOutIcon } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";

/** Signs the user out of this app AND out of Microsoft Entra ID. */
export function SignOutButton({ variant = "ghost" }: { variant?: "ghost" | "solid" }) {
  const styles =
    variant === "solid"
      ? "inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800 disabled:opacity-70"
      : "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-70";

  return (
    <form action={signOutEverywhere}>
      <SubmitButton pendingText="Signing out…" className={styles}>
        <LogOutIcon className="size-4" />
        Sign out
      </SubmitButton>
    </form>
  );
}
