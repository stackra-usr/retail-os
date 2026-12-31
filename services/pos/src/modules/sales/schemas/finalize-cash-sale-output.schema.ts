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
  /** Tax-inclusive total. */
  @Int({ min: 0 })
  totalMinor!: number;

  /** Change returned. */
  @Int({ min: 0 })
  changeMinor!: number;

  /** Sale id. */
  saleId!: string;

  /** Issued receipt number. */
  receiptNumber!: string;

  /** Whether this response replayed a prior commit. */
  replayed = false;

  /** Whether print should be retried. */
  reprint = false;
}
