/**
 * Stackra file contract:
 * Purpose: Authenticated store list.
 * Boundary: stores the caller may enter.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { StoreView } from "#modules/stores/schemas/store-view.schema";

/** Stores the signed-in staff member may select. */
export class ListStoresOutput extends Schema {
  /** Documents the ListStoresOutput stores declaration in this file. */
  stores!: StoreView[];
}
