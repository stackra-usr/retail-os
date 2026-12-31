/**
 * Stackra file contract:
 * Purpose: Input for listing sales at one store.
 * Boundary: store id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** List sales for one store. */
export class ListSalesInput extends Schema {
  /** Documents the ListSalesInput storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
