/**
 * Stackra file contract:
 * Purpose: Resolve the public API origin for dashboard calls.
 * Boundary: build-time public value only. No secret.
 * Runtime: browser
 * Governing contract: ADR 0294
 */

/** Gateway origin used by the merchant dashboard. */
export function apiOrigin(): string {
  return "http://localhost:4000";
}
