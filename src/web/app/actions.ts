"use server";

import { signIn } from "@/auth";
import { config } from "@/lib/config";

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
