/**
 * Stackra file contract:
 * Purpose: One finalized sale as lists and reports read it.
 * Boundary: ids and money only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** One sale row. */
export class SaleView extends Schema {
  /** Documents the SaleView totalMinor declaration in this file. */
  @Int({ min: 0 })
  totalMinor!: number;

  /** Documents the SaleView taxMinor declaration in this file. */
  @Int({ min: 0 })
  taxMinor!: number;

  /** Promotion discount on the sale. */
  @Int({ min: 0 })
  discountMinor = 0;

  /** Documents the SaleView saleId declaration in this file. */
  saleId!: string;

  /** Documents the SaleView receiptId declaration in this file. */
  receiptId!: string;

  /** Documents the SaleView state declaration in this file. */
  state!: string;

  /** Customer attached to the sale, or empty. */
  customerId = "";
}
