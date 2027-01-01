/**
 * Stackra file contract:
 * Purpose: Currently selected store.
 * Boundary: empty when none is selected or the grant is gone.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { StoreView } from "#modules/stores/schemas/store-view.schema";

/** The caller's selected store, if the live grant still allows it. */
export class SelectedStoreOutput extends Schema {
  /** Only the live owner grant may publish a storefront. */
  canManageStorefront = false;

  /** Tenant currency for published prices. */
  currency = "";

  /** Documents the SelectedStoreOutput store declaration in this file. */
  store!: StoreView | null;
}
