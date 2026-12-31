/**
 * Stackra file contract:
 * Purpose: Refuse another charge while a previous attempt is unknown.
 * Boundary: stable refusal code `payment_unresolved`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** Resolve the unknown payment before another charge. */
export class PaymentUnresolvedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
