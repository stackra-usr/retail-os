/**
 * Stackra file contract:
 * Purpose: Refuse a delivery when the installation is revoked or the event is not allowed.
 * Boundary: stable refusal code `delivery_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The delivery cannot proceed. */
export class DeliveryRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
