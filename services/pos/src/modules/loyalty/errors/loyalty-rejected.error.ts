/**
 * Stackra file contract:
 * Purpose: Refuse a loyalty earn or redeem that cannot be posted.
 * Boundary: stable refusal code `loyalty_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The loyalty change cannot be posted. */
export class LoyaltyRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
