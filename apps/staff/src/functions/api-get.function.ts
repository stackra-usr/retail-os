/**
 * Stackra file contract:
 * Purpose: GET a generated service route from the staff app.
 * Boundary: HTTP only. Never imports a service package.
 * Runtime: react-native
 * Governing contract: ADR 0294
 */
import { apiOrigin } from "./api-origin.function";
import { sessionToken } from "./session-token.function";

/** Read JSON from a protected or public API path. */
export async function apiGet<T>(path: string): Promise<T> {
  const headers: Record<string, string> = { accept: "application/json" };
  const token = sessionToken();
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${apiOrigin()}${path}`, { headers });
  if (!response.ok) throw new Error(`request_failed_${response.status}`);
  return (await response.json()) as T;
}
