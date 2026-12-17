// The sign-in page. Public: proxy.ts lets everyone open it.
import { Suspense } from "react";
import { signInWithMicrosoft } from "@/app/actions";
import { Brand } from "@/components/brand";
import { AlertIcon, BuildingIcon, CheckCircleIcon, LayersIcon, MicrosoftLogo, WrenchIcon } from "@/components/icons";
import { SubmitButton } from "@/components/submit-button";

export const metadata = { title: "Sign in" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function SignInPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.1fr_1fr]">
      <HeroPanel />

      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm">
          <div className="lg:hidden">
            <Brand href="/signin" />
          </div>
          <h1 className="mt-10 text-3xl font-semibold tracking-tight text-slate-900 lg:mt-0">Sign in</h1>
          <p className="mt-2 text-slate-500">Use your organisation&apos;s Microsoft account to continue.</p>

          <Suspense fallback={<div className="mt-8 h-12 animate-pulse rounded-xl bg-slate-100" />}>
            <SignInForm searchParams={searchParams} />
          </Suspense>

          <div className="mt-10 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 ring-1 ring-slate-200">
            <p className="font-medium text-slate-900">Access is by invitation</p>
            <p className="mt-1">
              Your building administrator creates your account. If you can&apos;t sign in, ask them to invite the
              email address you use at work.
            </p>
          </div>

          <p className="mt-8 text-xs text-slate-500">
            We never see your password. Microsoft Entra ID signs you in and tells BuildingOps who you are.
          </p>
        </div>
      </section>
    </main>
  );
}

const ERRORS = new Map<string, string>([
  ["Configuration", "Sign-in is not set up correctly on the server. Check the AUTH_ settings in .env.local."],
  ["AccessDenied", "Access was denied. If you think this is wrong, contact your building administrator."],
  ["Verification", "The sign-in link is no longer valid. Please try again."],
]);

async function SignInForm({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

  const callbackUrl = first(params.callbackUrl) ?? "/";
  const error = first(params.error);
  const reason = first(params.reason);

  const message = error
    ? (ERRORS.get(error) ?? "Sign-in did not complete. Please try again.")
    : reason === "expired"
      ? "Your session has expired. Please sign in again."
      : null;

  return (
    <form action={signInWithMicrosoft} className="mt-8 space-y-4">
      {message && (
        <div role="alert" className="flex gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-800 ring-1 ring-rose-200">
          <AlertIcon className="mt-0.5 size-4 shrink-0" />
          <p>{message}</p>
        </div>
      )}
      {/* Checked again on the server: only paths inside this app are accepted */}
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      <SubmitButton
        pendingText="Redirecting to Microsoft…"
        className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-slate-400 hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-wait disabled:opacity-70"
      >
        <MicrosoftLogo className="size-5" />
        Sign in with Microsoft
      </SubmitButton>
    </form>
  );
}

/** The left half: brand, promise and a stylised building. Static, so it loads instantly. */
function HeroPanel() {
  const points = [
    { icon: LayersIcon, text: "Floors and units of every building in one view" },
    { icon: WrenchIcon, text: "Maintenance requests from report to resolution" },
    { icon: CheckCircleIcon, text: "Everyone sees only what their role allows" },
  ];

  return (
    <section className="relative hidden overflow-hidden bg-linear-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white lg:flex lg:flex-col">
      <div className="bg-grid-white absolute inset-0 opacity-20" />
      <div className="absolute -top-24 -right-24 size-96 rounded-full bg-fuchsia-400/30 blur-3xl" />
      <div className="absolute -bottom-32 -left-16 size-96 rounded-full bg-sky-400/20 blur-3xl" />

      <div className="relative">
        <Brand inverted href="/signin" />
      </div>

      <div className="relative mt-auto max-w-lg">
        <h2 className="text-4xl leading-tight font-semibold tracking-tight">
          Run every building from one calm, clear place.
        </h2>
        <ul className="mt-8 space-y-4">
          {points.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-indigo-50">
              <span className="grid size-9 place-items-center rounded-lg bg-white/10 ring-1 ring-white/20">
                <Icon className="size-5" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <SkylineArt />
    </section>
  );
}

function SkylineArt() {
  return (
    <div className="relative mt-12 flex items-end gap-3" aria-hidden="true">
      {[
        { h: "h-28", w: "w-16" },
        { h: "h-44", w: "w-20" },
        { h: "h-36", w: "w-14" },
        { h: "h-56", w: "w-24" },
        { h: "h-32", w: "w-16" },
        { h: "h-40", w: "w-20" },
      ].map((b, i) => (
        <div key={i} className={`${b.h} ${b.w} bg-windows relative rounded-t-lg bg-white/10 ring-1 ring-white/20`}>
          {i === 3 && (
            <BuildingIcon className="absolute -top-8 left-1/2 size-6 -translate-x-1/2 text-white/70" />
          )}
        </div>
      ))}
    </div>
  );
}
