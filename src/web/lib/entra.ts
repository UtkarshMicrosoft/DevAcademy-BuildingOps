// Talks to Microsoft Entra ID directly for the two things Auth.js does not do for us:
// refreshing the API access token, and signing the user out of Entra (not only out of this app).
import { config } from "@/lib/config";

/** https://login.microsoftonline.com/<tenant ID> (the issuer without "/v2.0") */
function authority(): string {
  return config.issuer().replace(/\/v2\.0\/?$/, "");
}

/** The scopes we ask Entra for: who you are, a refresh token, and a token for OUR API. */
export function requestedScopes(): string {
  return `openid profile email offline_access ${config.apiScope()}`;
}

export type RefreshedTokens = {
  accessToken: string;
  /** Unix time in seconds */
  expiresAt: number;
  /** Entra usually returns a new refresh token; keep the old one if it does not */
  refreshToken?: string;
};

/** Swaps a refresh token for a new API access token (server side only, uses the client secret). */
export async function refreshAccessToken(refreshToken: string): Promise<RefreshedTokens> {
  const response = await fetch(`${authority()}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId(),
      client_secret: config.clientSecret(),
      grant_type: "refresh_token",
      refresh_token: refreshToken,
      scope: requestedScopes(),
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });

  const body = (await response.json()) as {
    access_token?: string;
    expires_in?: number;
    refresh_token?: string;
    error?: string;
  };

  if (!response.ok || !body.access_token) {
    // Never log the token or the response body: it can contain secrets
    throw new Error(`Entra refused the token refresh (${body.error ?? response.status}).`);
  }

  return {
    accessToken: body.access_token,
    expiresAt: Math.floor(Date.now() / 1000) + (body.expires_in ?? 3600),
    refreshToken: body.refresh_token,
  };
}

/** The Entra sign-out page. Entra sends the user back to /signed-out afterwards. */
export function entraLogoutUrl(idToken?: string): string {
  const url = new URL(`${authority()}/oauth2/v2.0/logout`);
  url.searchParams.set("post_logout_redirect_uri", `${config.appBaseUrl()}/signed-out`);
  if (idToken) url.searchParams.set("id_token_hint", idToken); // skips the "pick an account" screen
  return url.toString();
}
