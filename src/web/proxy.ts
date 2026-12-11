// Runs before every page request (Next.js 16 renamed middleware.ts to proxy.ts).
// Auth.js checks the session here: signed-out users go to /signin, and a refreshed
// API token is written back into the session cookie.
export { auth as proxy } from "@/auth";

export const config = {
  // Sign-out must bypass session refresh, even when the session is invalid.
  matcher: ["/((?!signout/?$|api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
