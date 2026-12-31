/**
 * Stackra file contract:
 * Purpose: Input for listing stock at one store.
 * Boundary: store id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** List stock for one store. */
export class ListStockInput extends Schema {
  /** Documents the ListStockInput storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
