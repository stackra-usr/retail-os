/**
 * Stackra file contract:
 * Purpose: Override the public POS API gateway origin at runtime from Settings.
 * Boundary: public gateway URL only; no secrets.
 * Runtime: react-native
 * Governing contract: ADR 0294.
 */

const OVERRIDE_KEY = "__ORGANZA_STAFF_API_ORIGIN__";

/** Update the POS API origin at runtime (from Settings). */
export function setApiOrigin(next: string): void {
  const cleaned = next.trim().replace(/\/+$/, "");
  (globalThis as Record<string, unknown>)[OVERRIDE_KEY] = cleaned.length > 0 ? cleaned : null;
}
