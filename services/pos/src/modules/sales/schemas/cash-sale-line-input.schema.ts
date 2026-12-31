/**
 * Stackra file contract:
 * Purpose: One scanned sale line.
 * Boundary: sku and quantity only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** One scanned line. */
export class CashSaleLineInput extends Schema {
  /** Documents the CashSaleLineInput sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Documents the CashSaleLineInput quantity declaration in this file. */
  @Int({ min: 1 })
  quantity!: number;
}
