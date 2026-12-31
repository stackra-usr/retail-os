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
  /** Catalog SKU. */
  @Str({ max: 64 })
  sku!: string;

  /** Whole units. */
  @Int({ min: 1 })
  quantity!: number;
}
