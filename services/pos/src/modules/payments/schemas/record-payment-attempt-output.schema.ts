/**
 * Stackra file contract:
 * Purpose: Result of recording a payment attempt.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Recorded attempt. */
export class RecordPaymentAttemptOutput extends Schema {
  attemptId!: string;

  state!: string;
}
