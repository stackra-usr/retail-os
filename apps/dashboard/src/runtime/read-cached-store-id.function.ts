/**
 * Stackra file contract:
 * Purpose: read the locally cached active store id for store-scoped list queries.
 * Boundary: browser storage read only.
 * Runtime: browser
 * Governing contract: ADR 0305.
 */
const STORE_STORAGE_KEY = "retail-os.selected-store-id";

/** Read the locally cached active store id. */
export function readCachedStoreId(): string | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage.getItem(STORE_STORAGE_KEY);
  } catch {
    return null;
  }
}
