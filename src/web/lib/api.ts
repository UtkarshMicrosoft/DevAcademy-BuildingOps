// Every call to the BuildingOps API goes through here, on the server, with the user's
// access token in the Authorization header. The browser never sees the token.
import { cache } from "react";
import { config } from "@/lib/config";
import { getApiAccessToken } from "@/lib/session";
import type { BuildingDetail, BuildingSummary, Me } from "@/lib/types";

/**
 * ok: true  -> data is the parsed JSON
 * ok: false -> status is the HTTP status (401, 403, 404 ...) or 0 when the API is unreachable
 */
export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number };

async function apiGet<T>(path: string): Promise<ApiResult<T>> {
  const accessToken = await getApiAccessToken();
  if (!accessToken) return { ok: false, status: 401 };

  let response: Response;
  try {
    response = await fetch(`${config.apiBaseUrl()}${path}`, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
  } catch {
    return { ok: false, status: 0 }; // API not running, wrong API_BASE_URL, or timeout
  }

  if (!response.ok) return { ok: false, status: response.status };
  return { ok: true, data: (await response.json()) as T };
}

// cache() = at most one call per page request, even when several components ask for it

/** The signed-in user's account and role assignments. 403 means "not invited". */
export const getMe = cache(() => apiGet<Me>("/api/v1/me"));

/** The buildings this user may see (the API filters by role). */
export const getBuildings = cache(async (): Promise<ApiResult<BuildingSummary[]>> => {
  // Today the API returns a plain list. From Week 3 (pagination) it returns
  // { items, page, pageSize, totalCount }. Accept both so this page keeps working.
  const result = await apiGet<BuildingSummary[] | { items: BuildingSummary[] }>("/api/v1/buildings");
  if (!result.ok) return result;
  return { ok: true, data: Array.isArray(result.data) ? result.data : result.data.items };
});

const GUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** One building with its floors and units. 403 = not yours, 404 = does not exist. */
export const getBuilding = cache(async (id: string): Promise<ApiResult<BuildingDetail>> => {
  if (!GUID.test(id)) return { ok: false, status: 404 };
  return apiGet<BuildingDetail>(`/api/v1/buildings/${id}`);
});
