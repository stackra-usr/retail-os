/**
 * Stackra file contract:
 * Purpose: write or clear the locally cached active store id.
 * Boundary: browser storage write only.
 * Runtime: browser
 * Governing contract: ADR 0305.
 */
const STORE_STORAGE_KEY = "retail-os.selected-store-id";

/** Cache the active store id so store-scoped resource tables filter automatically. */
export function writeCachedStoreId(storeId: string | null): void {
  try {
    if (typeof sessionStorage === "undefined") return;
    if (!storeId) sessionStorage.removeItem(STORE_STORAGE_KEY);
    else sessionStorage.setItem(STORE_STORAGE_KEY, storeId);
  } catch {
    // Ignore storage errors.
  }
}
