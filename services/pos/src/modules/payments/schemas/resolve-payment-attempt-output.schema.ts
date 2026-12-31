/**
 * Stackra file contract:
 * Purpose: Result of resolving a payment attempt.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Resolved attempt. */
export class ResolvePaymentAttemptOutput extends Schema {
  attemptId!: string;

  state!: string;
}
