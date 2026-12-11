import { LogOutIcon } from "@/components/icons";

/** Signs the user out of this app AND out of Microsoft Entra ID. */
export function SignOutButton({ variant = "ghost" }: { variant?: "ghost" | "solid" }) {
  const styles =
    variant === "solid"
      ? "inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-slate-800"
      : "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900";

  return (
    <form action="/signout" method="post">
      <button type="submit" className={styles}>
        <LogOutIcon className="size-4" />
        Sign out
      </button>
    </form>
  );
}
