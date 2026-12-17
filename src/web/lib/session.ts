// Reads the encrypted session cookie on the server. Use only from Server Components,
// Server Actions and Route Handlers: the tokens inside must never be sent to the browser.
import { headers } from "next/headers";
import { getToken, type JWT } from "next-auth/jwt";
import { config } from "@/lib/config";
import { refreshAccessToken } from "@/lib/entra";

/** The decoded session cookie, or null when the user is not signed in. */
export async function readSessionToken(): Promise<JWT | null> {
  const requestHeaders = await headers();
  const secret = config.authSecret();

  // Auth.js names the cookie "__Secure-authjs.session-token" on https and
  // "authjs.session-token" on http (localhost). Try both.
  for (const secureCookie of [true, false]) {
    const token = await getToken({ req: { headers: requestHeaders }, secret, secureCookie });
    if (token) return token;
  }
  return null;
}

/**
 * A valid access token for the BuildingOps API, or null when the user must sign in again.
 * proxy.ts normally refreshes the token before it expires. If the user was idle for longer
 * than the token lifetime, we refresh it here for this request only.
 */
export async function getApiAccessToken(): Promise<string | null> {
  const token = await readSessionToken();
  if (!token?.accessToken || token.error) return null;

  const now = Math.floor(Date.now() / 1000);
  if (!token.expiresAt || now < token.expiresAt - 60) return token.accessToken;

  if (!token.refreshToken) return null;
  try {
    return (await refreshAccessToken(token.refreshToken)).accessToken;
  } catch {
    return null;
  }
}
