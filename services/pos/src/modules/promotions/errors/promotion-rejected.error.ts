/**
 * Stackra file contract:
 * Purpose: Refuse a promotion write that cannot be completed.
 * Boundary: stable refusal code `promotion_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The promotion cannot be saved. */
export class PromotionRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
