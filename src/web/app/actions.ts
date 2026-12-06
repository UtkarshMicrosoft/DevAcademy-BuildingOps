"use server";
// Server Actions: they run on the server when the user submits the sign-in or sign-out form.

import { redirect } from "next/navigation";
import { signIn, signOut } from "@/auth";
import { config } from "@/lib/config";
import { entraLogoutUrl } from "@/lib/entra";
import { readSessionToken } from "@/lib/session";

/**
 * Only allow going back to a page of THIS app after sign-in (no open redirect).
 * Accepts "/buildings" or "http://localhost:3000/buildings"; anything else becomes "/".
 */
function safeCallbackUrl(value: FormDataEntryValue | null): string {
  if (typeof value !== "string" || value.length === 0) return "/";
  try {
    const base = new URL(config.appBaseUrl());
    const target = new URL(value, base);
    if (target.origin !== base.origin) return "/";
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/";
  }
}

export async function signInWithMicrosoft(formData: FormData) {
  await signIn("microsoft-entra-id", { redirectTo: safeCallbackUrl(formData.get("callbackUrl")) });
}

/** Clears our session cookie, then signs the user out of Entra too. */
export async function signOutEverywhere() {
  const token = await readSessionToken(); // read the ID token before the cookie is deleted
  await signOut({ redirect: false });
  redirect(entraLogoutUrl(token?.idToken));
}
