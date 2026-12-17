// Entra sends the user here after signing out (post_logout_redirect_uri).
import Link from "next/link";
import { Brand } from "@/components/brand";
import { CheckCircleIcon } from "@/components/icons";

export const metadata = { title: "Signed out" };

export default function SignedOutPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6">
      <Brand href="/signin" />
      <div className="mt-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/60">
          <CheckCircleIcon className="size-7" />
        </div>
        <h1 className="mt-6 text-2xl font-semibold text-slate-900">You&apos;re signed out</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          You have been signed out of BuildingOps and of your Microsoft account in this browser.
        </p>
        <Link
          href="/signin"
          className="mt-8 inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700"
        >
          Sign in again
        </Link>
      </div>
    </main>
  );
}
