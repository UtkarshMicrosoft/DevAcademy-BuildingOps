// Adds our own fields to the Auth.js types so TypeScript knows about them.
import "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    /** Set when the API token could not be refreshed; the user must sign in again */
    error?: "RefreshTokenError";
  }
}

declare module "next-auth/jwt" {
  /** Lives only inside the encrypted HttpOnly cookie, never in the browser */
  interface JWT {
    accessToken?: string;
    refreshToken?: string;
    idToken?: string;
    /** Unix time in seconds */
    expiresAt?: number;
    error?: "RefreshTokenError";
  }
}
