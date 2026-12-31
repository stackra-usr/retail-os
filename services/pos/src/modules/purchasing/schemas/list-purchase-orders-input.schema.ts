/**
 * Stackra file contract:
 * Purpose: Input for listing purchase orders at one store.
 * Boundary: store id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** List purchase orders for one store. */
export class ListPurchaseOrdersInput extends Schema {
  /** Store whose orders are listed. */
  storeId!: PublicId<"sto">;
}
