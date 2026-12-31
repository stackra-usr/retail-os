/**
 * Stackra file contract:
 * Purpose: Result of a finalized or replayed cash sale.
 * Boundary: ids and amounts only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Finalized cash sale. */
export class FinalizeCashSaleOutput extends Schema {
  /** Documents the FinalizeCashSaleOutput totalMinor declaration in this file. */
  @Int({ min: 0 })
  totalMinor!: number;

  /** Documents the FinalizeCashSaleOutput changeMinor declaration in this file. */
  @Int({ min: 0 })
  changeMinor!: number;

  /** Promotion discount applied to the sale. */
  @Int({ min: 0 })
  discountMinor = 0;

  /** Loyalty points earned by the attached customer. */
  @Int({ min: 0 })
  loyaltyPoints = 0;

  /** Documents the FinalizeCashSaleOutput saleId declaration in this file. */
  saleId!: string;

  /** Issued receipt number. */
  receiptNumber!: string;

  /** Whether this response replayed a prior commit. */
  replayed = false;

  /** Whether print should be retried. */
  reprint = false;
}
