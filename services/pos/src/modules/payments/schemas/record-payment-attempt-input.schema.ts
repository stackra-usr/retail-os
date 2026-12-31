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
  /** Documents the RecordPaymentAttemptInput amountMinor declaration in this file. */
  @Int({ min: 0 })
  amountMinor!: number;

  /** Documents the RecordPaymentAttemptInput providerAttemptId declaration in this file. */
  @Str({ max: 80 })
  providerAttemptId!: string;

  /** Documents the RecordPaymentAttemptInput saleId declaration in this file. */
  saleId = "";
}
