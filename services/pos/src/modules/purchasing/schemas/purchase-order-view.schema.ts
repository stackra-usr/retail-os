/**
 * Stackra file contract:
 * Purpose: One purchase order as lists read it.
 * Boundary: ids, quantities and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** One purchase order row. */
export class PurchaseOrderView extends Schema {
  /** Units requested on the purchase order. */
  @Int({ min: 1 })
  ordered!: number;

  /** Units received so far. */
  @Int({ min: 0 })
  received!: number;

  /** Purchase order id. */
  orderId!: string;

  /** Supplier of the order. */
  supplierId!: string;

  /** SKU being purchased. */
  sku!: string;

  /** `open` or `closed`. */
  state!: string;
}
