/**
 * Stackra file contract:
 * Purpose: Purchase order list for one store.
 * Boundary: orders of the granted store.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { PurchaseOrderView } from "#modules/purchasing/schemas/purchase-order-view.schema";

/** Purchase orders of one store. */
export class ListPurchaseOrdersOutput extends Schema {
  /** Orders of the store. */
  orders!: PurchaseOrderView[];
}
