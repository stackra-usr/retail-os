/**
 * Stackra file contract:
 * Purpose: Input for persisting an external payment attempt before a provider call.
 * Boundary: no card data.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** Record one payment attempt. */
export class RecordPaymentAttemptInput extends Schema {
  @Int({ min: 0 })
  amountMinor!: number;

  @Str({ max: 80 })
  providerAttemptId!: string;

  saleId = "";
}
