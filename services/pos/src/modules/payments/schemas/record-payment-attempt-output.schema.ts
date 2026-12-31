/**
 * Stackra file contract:
 * Purpose: Result of recording a payment attempt.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the RecordPaymentAttemptOutput declaration in this file. */
export class RecordPaymentAttemptOutput extends Schema {
  /** Documents the RecordPaymentAttemptOutput attemptId declaration in this file. */
  attemptId!: string;

  /** Documents the RecordPaymentAttemptOutput state declaration in this file. */
  state!: string;
}
