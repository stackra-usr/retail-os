/**
 * Stackra file contract:
 * Purpose: read the stored operator bearer token from sessionStorage.
 * Boundary: browser storage read only.
 * Runtime: browser
 * Governing contract: ADR 0305.
 */
const TOKEN_STORAGE_KEY = "retail-os.dev-token";

/** Read the stored operator bearer token, if any. */
export function readOperatorToken(): string | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage.getItem(TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}
