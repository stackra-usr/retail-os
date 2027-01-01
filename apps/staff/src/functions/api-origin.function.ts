/**
 * Stackra file contract:
 * Purpose: Resolve the public POS API gateway origin for Organza Staff.
 * Boundary: public gateway URL only; no secrets.
 * Runtime: react-native
 * Governing contract: ADR 0294.
 */

const DEFAULT_API_ORIGIN = "https://api.figentra.store/pos";
const OVERRIDE_KEY = "__ORGANZA_STAFF_API_ORIGIN__";

/** Current POS API origin (configurable via EXPO_PUBLIC_API_ORIGIN or Settings). */
export function apiOrigin(): string {
  const override = (globalThis as Record<string, unknown>)[OVERRIDE_KEY];
  if (typeof override === "string" && override.length > 0) return override;
  const envOrigin =
    typeof process !== "undefined" && process.env
      ? process.env.EXPO_PUBLIC_API_ORIGIN
      : undefined;
  return envOrigin && envOrigin.trim().length > 0
    ? envOrigin.trim().replace(/\/+$/, "")
    : DEFAULT_API_ORIGIN;
}
