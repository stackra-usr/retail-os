/**
 * Stackra file contract:
 * Purpose: store or clear the operator bearer token in sessionStorage.
 * Boundary: browser storage write only.
 * Runtime: browser
 * Governing contract: ADR 0305.
 */
const TOKEN_STORAGE_KEY = "retail-os.dev-token";

/** Store or clear the operator bearer token. */
export function writeOperatorToken(token: string | null): void {
  try {
    if (typeof sessionStorage === "undefined") return;
    if (token === null || token.trim() === "") {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } else {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token.trim());
    }
  } catch {
    // Ignore storage errors.
  }
}
