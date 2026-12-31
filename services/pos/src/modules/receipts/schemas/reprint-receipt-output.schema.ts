/**
 * Stackra file contract:
 * Purpose: Reprint result. The issued number is unchanged.
 * Boundary: receipt number only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the ReprintReceiptOutput declaration in this file. */
export class ReprintReceiptOutput extends Schema {
  /** Documents the ReprintReceiptOutput receiptNumber declaration in this file. */
  receiptNumber!: string;
}
