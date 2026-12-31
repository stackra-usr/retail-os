/**
 * Stackra file contract:
 * Purpose: Resolve the public API origin for staff app calls.
 * Boundary: public local gateway only. No secret.
 * Runtime: react-native
 * Governing contract: ADR 0294
 */

/** Gateway origin used by the staff app. */
export function apiOrigin(): string {
  return "http://localhost:4000";
}
