/**
 * Stackra file contract:
 * Purpose: POST, PUT or PATCH a generated service route from the dashboard.
 * Boundary: HTTP only. Never imports a service package.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { apiOrigin } from "./api-origin.function";

/**
 * Write JSON to a protected API path.
 *
 * Every write carries a fresh idempotency key so a retried click cannot create
 * a second product, sale refund or installation. The local development token is
 * the only identity stand-in; business rules stay on the services.
 */
export async function apiSend<T>(
  path: string,
  body: unknown,
  method: "POST" | "PUT" | "PATCH" = "POST",
): Promise<T> {
  const token = sessionStorage.getItem("retail-os.dev-token");
  const headers: Record<string, string> = {
    accept: "application/json",
    "content-type": "application/json",
    "idempotency-key": crypto.randomUUID(),
  };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = await fetch(`${apiOrigin()}${path}`, {
    method,
    headers,
    credentials: "include",
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`request_failed_${response.status}`);
  return (await response.json()) as T;
}
