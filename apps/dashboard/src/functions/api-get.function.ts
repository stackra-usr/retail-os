/**
 * Stackra file contract:
 * Purpose: GET a generated service route from the dashboard.
 * Boundary: HTTP only. Never imports a service package.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { apiOrigin } from "./api-origin.function";

/**
 * Read JSON from a protected or public API path.
 *
 * The local development token is attached when the operator stored one. Cookies
 * stay included so a future hosted session can replace the token without a
 * second client.
 */
export async function apiGet<T>(path: string): Promise<T> {
  const token = sessionStorage.getItem("retail-os.dev-token");
  const headers: Record<string, string> = { accept: "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${apiOrigin()}${path}`, { headers, credentials: "include" });
  if (!response.ok) throw new Error(`request_failed_${response.status}`);
  return (await response.json()) as T;
}
