// Reads the server-side settings from .env.local (never sent to the browser).
// A missing value stops the request with a clear message instead of a confusing error later.

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not set. Add it to src/web/.env.local (see src/web/.env.example).`);
  }
  return value;
}

export const config = {
  /** Base address of the BuildingOps API, for example http://localhost:5062 */
  apiBaseUrl: () => required("API_BASE_URL").replace(/\/+$/, ""),
  /** The API scope from the Entra API registration: api://<API client ID>/access_as_user */
  apiScope: () => required("API_SCOPE"),
  /** Public address of this web app, used to come back after signing out of Entra */
  appBaseUrl: () => (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/+$/, ""),
  /** https://login.microsoftonline.com/<tenant ID>/v2.0 */
  issuer: () => required("AUTH_MICROSOFT_ENTRA_ID_ISSUER"),
  clientId: () => required("AUTH_MICROSOFT_ENTRA_ID_ID"),
  clientSecret: () => required("AUTH_MICROSOFT_ENTRA_ID_SECRET"),
  authSecret: () => required("AUTH_SECRET"),
};
