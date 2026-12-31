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
  /** Documents the RefundSaleInput unitsRestocked declaration in this file. */
  @Int({ min: 0 })
  unitsRestocked!: number;

  /** Documents the RefundSaleInput refundMinor declaration in this file. */
  @Int({ min: 0 })
  refundMinor!: number;

  /** Documents the RefundSaleInput saleId declaration in this file. */
  saleId!: PublicId<"sal">;

  /** SKU restocked when units are returned to stock. */
  sku = "";
}
