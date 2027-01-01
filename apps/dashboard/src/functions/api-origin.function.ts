/**
 * Stackra file contract:
 * Purpose: Resolve the public API origin for dashboard calls.
 * Boundary: build-time public value only. No secret.
 * Runtime: browser
 * Governing contract: ADR 0294
 */

/** Gateway origin used by the merchant dashboard. */
export function apiOrigin(): string {
  const configured = import.meta.env.VITE_API_ORIGIN?.trim();
  return configured ? configured.replace(/\/+$/, "") : "http://localhost:4000";
}
