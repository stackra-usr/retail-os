/**
 * Stackra file contract:
 * Purpose: Result of resolving a payment attempt.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the ResolvePaymentAttemptOutput declaration in this file. */
export class ResolvePaymentAttemptOutput extends Schema {
  /** Documents the ResolvePaymentAttemptOutput attemptId declaration in this file. */
  attemptId!: string;

  /** Documents the ResolvePaymentAttemptOutput state declaration in this file. */
  state!: string;
}
