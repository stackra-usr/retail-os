/**
 * Stackra file contract:
 * Purpose: Refuse a purchase order or delivery that cannot be posted.
 * Boundary: stable refusal code `purchase_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The purchase cannot be posted. */
export class PurchaseRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
