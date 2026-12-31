/**
 * Stackra file contract:
 * Purpose: Reprint result. The issued number is unchanged.
 * Boundary: receipt number only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Reprinted receipt. */
export class ReprintReceiptOutput extends Schema {
  receiptNumber!: string;
}
