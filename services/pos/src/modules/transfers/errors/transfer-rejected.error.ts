/**
 * Stackra file contract:
 * Purpose: Refuse a transfer that cannot be posted.
 * Boundary: stable refusal code `transfer_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The transfer cannot be posted. */
export class TransferRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
