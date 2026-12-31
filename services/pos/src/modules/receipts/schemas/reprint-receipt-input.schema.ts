/**
 * Stackra file contract:
 * Purpose: Input for reprinting an issued receipt.
 * Boundary: sale id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Reprint one receipt. */
export class ReprintReceiptInput extends Schema {
  saleId!: PublicId<"sal">;
}
