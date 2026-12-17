import { signOut } from "@/auth";
import { config } from "@/lib/config";
import { entraLogoutUrl } from "@/lib/entra";
import { readSessionToken } from "@/lib/session";

export async function POST(request: Request) {
  // Auth.js's server-side signOut skips its own CSRF check.
  if (request.headers.get("origin") !== new URL(config.appBaseUrl()).origin) {
    return new Response(null, { status: 403 });
  }

  const token = await readSessionToken();
  await signOut({ redirect: false });
  return Response.redirect(entraLogoutUrl(token?.idToken), 303);
}
