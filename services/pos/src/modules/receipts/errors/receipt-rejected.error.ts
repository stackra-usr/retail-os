/**
 * Stackra file contract:
 * Purpose: Refuse a reprint when the issued receipt cannot be loaded.
 * Boundary: stable refusal code `receipt_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The receipt cannot be reprinted. */
export class ReceiptRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
