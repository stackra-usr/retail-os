/**
 * Stackra file contract:
 * Purpose: Input for resolving a persisted payment attempt.
 * Boundary: attempt id and outcome only. No card data.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema, Str } from "@stackra/validation";

/** Resolve one payment attempt. */
export class ResolvePaymentAttemptInput extends Schema {
  /** Outcome: `unknown`, `captured` or `declined`. */
  @Str({ max: 20 })
  state!: string;

  /** Attempt to resolve. */
  attemptId!: PublicId<"pat">;
}
