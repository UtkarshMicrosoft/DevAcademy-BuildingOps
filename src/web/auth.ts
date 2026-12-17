// Auth.js configuration: sign-in with Microsoft Entra ID, used as a backend-for-frontend (BFF).
// The Entra tokens stay inside the encrypted, HttpOnly session cookie. They are never put in
// the session object, so they never reach the browser (ARC-05).
import NextAuth from "next-auth";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";
import { config } from "@/lib/config";
import { refreshAccessToken, requestedScopes } from "@/lib/entra";

// Pages anyone can open without signing in
const PUBLIC_PATHS = ["/signin", "/signed-out"];

// Refresh the API token when less than 5 minutes are left
const REFRESH_MARGIN_SECONDS = 5 * 60;

// Lazy initialisation: the settings are read on each request, not when the app is built,
// so "npm run build" in CI works without any secrets.
export const { handlers, auth, signIn, signOut } = NextAuth(() => ({
  secret: config.authSecret(),
  providers: [
    MicrosoftEntraID({
      clientId: config.clientId(),
      clientSecret: config.clientSecret(),
      issuer: config.issuer(),
      authorization: { params: { scope: requestedScopes() } },
      // Use only the ID token claims. The default also downloads the profile photo from
      // Microsoft Graph, which our API token is not valid for.
      profile(profile) {
                const claims = profile as unknown as Record<string, unknown>;
        return {
          id: String(claims.sub),
          name: typeof claims.name === "string" ? claims.name : null,
          email:
            typeof claims.preferred_username === "string"
              ? claims.preferred_username
              : typeof claims.email === "string"
                ? claims.email
                : null,
          image: null,
        };
      },
    }),
  ],

  pages: { signIn: "/signin", error: "/signin" },

  // A working day. After that the user signs in again (Entra usually does it silently).
  session: { strategy: "jwt", maxAge: 8 * 60 * 60 },

  callbacks: {
    // Runs in proxy.ts on every page request: false sends the user to /signin
    authorized({ auth: session, request }) {
      const { pathname } = request.nextUrl;
      if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) return true;
      return Boolean(session?.user) && !session?.error;
    },

    // Builds the content of the encrypted session cookie
    async jwt({ token, account }) {
      if (account) {
        // First request after sign-in: keep what we need to call the API and to sign out
        return {
          ...token,
          accessToken: account.access_token,
          refreshToken: account.refresh_token,
          idToken: account.id_token,
          expiresAt: account.expires_at,
          error: undefined,
        };
      }

      const now = Math.floor(Date.now() / 1000);
      if (token.expiresAt && now < token.expiresAt - REFRESH_MARGIN_SECONDS) return token;

      if (!token.refreshToken) return { ...token, error: "RefreshTokenError" as const };
      try {
        const refreshed = await refreshAccessToken(token.refreshToken);
        return {
          ...token,
          accessToken: refreshed.accessToken,
          expiresAt: refreshed.expiresAt,
          refreshToken: refreshed.refreshToken ?? token.refreshToken,
          error: undefined,
        };
      } catch {
        return { ...token, error: "RefreshTokenError" as const };
      }
    },

    // What auth() and /api/auth/session return. Deliberately NO tokens here.
    session({ session, token }) {
      session.error = token.error;
      return session;
    },
  },
}));
