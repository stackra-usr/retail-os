/**
 * Stackra file contract:
 * Purpose: Result of a refund.
 * Boundary: ids and amounts.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the RefundSaleOutput declaration in this file. */
export class RefundSaleOutput extends Schema {
  /** Documents the RefundSaleOutput returnId declaration in this file. */
  returnId!: string;
}
