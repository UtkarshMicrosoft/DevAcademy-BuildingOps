// Runs before every page request (Next.js 16 renamed middleware.ts to proxy.ts).
// Auth.js checks the session here: signed-out users go to /signin, and a refreshed
// API token is written back into the session cookie.
export { auth as proxy } from "@/auth";

export const config = {
  // Everything except the Auth.js routes, Next.js internals and static files
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
