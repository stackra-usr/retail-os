/**
 * Stackra file contract:
 * Purpose: POST or PUT a generated service route from the staff app.
 * Boundary: HTTP only. Never imports a service package.
 * Runtime: react-native
 * Governing contract: ADR 0294
 */
import { apiOrigin } from "./api-origin.function";
import { sessionToken } from "./session-token.function";

/** Write JSON to a protected API path with an idempotency key. */
export async function apiSend<T>(
  path: string,
  body: unknown,
  method: "POST" | "PUT" = "POST",
): Promise<T> {
  const headers: Record<string, string> = {
    accept: "application/json",
    "content-type": "application/json",
    "idempotency-key": `${Date.now()}-${Math.random().toString(16).slice(2)}`,
  };
  const token = sessionToken();
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${apiOrigin()}${path}`, {
    method,
    headers,
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`request_failed_${response.status}`);
  return (await response.json()) as T;
}
