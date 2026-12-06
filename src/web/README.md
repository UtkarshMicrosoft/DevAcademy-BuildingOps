# BuildingOps web app

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, Auth.js (Microsoft Entra ID).

Setup and run instructions: see **"Run the web app locally"** in the [repository README](../../README.md).

## How sign-in works

1. `proxy.ts` runs before every page. Without a session it sends the user to `/signin`.
2. `/signin` posts to a Server Action that starts the Entra sign-in (`auth.ts`).
3. Entra returns to `/api/auth/callback/microsoft-entra-id`. Auth.js stores the Entra tokens in an
   **encrypted HttpOnly cookie**. The session object that the browser can read contains no tokens.
4. Pages call the API on the server through `lib/api.ts`, which adds `Authorization: Bearer <token>`.
5. `proxy.ts` refreshes the API token before it expires. Sign-out clears the cookie and signs the
   user out of Entra (`app/actions.ts`).

## Folders

| Path | What it holds |
|---|---|
| `auth.ts`, `proxy.ts` | Auth.js configuration and the page guard |
| `app/(app)/` | Signed-in pages: Overview, Buildings, building detail |
| `app/signin`, `app/signed-out` | Public pages |
| `app/actions.ts` | Sign-in and sign-out Server Actions |
| `components/` | Shared UI |
| `lib/` | Server-only helpers: settings, session, Entra, API client, API types |
