/**
 * Stackra file contract:
 * Purpose: Input for refunding a cash sale.
 * Boundary: units and money are independent.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema } from "@stackra/validation";

/** Refund one sale. */
export class RefundSaleInput extends Schema {
  @Int({ min: 0 })
  unitsRestocked!: number;

  @Int({ min: 0 })
  refundMinor!: number;

  saleId!: PublicId<"sal">;

  /** SKU restocked when units are returned to stock. */
  sku = "";
}
