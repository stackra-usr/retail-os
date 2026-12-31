/**
 * Stackra file contract:
 * Purpose: Refuse a customer write that cannot be completed.
 * Boundary: stable refusal code `customer_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The customer cannot be saved. */
export class CustomerRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
