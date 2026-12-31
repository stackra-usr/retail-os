/**
 * Stackra file contract:
 * Purpose: Result of a refund.
 * Boundary: ids and amounts.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Recorded return. */
export class RefundSaleOutput extends Schema {
  returnId!: string;
}
