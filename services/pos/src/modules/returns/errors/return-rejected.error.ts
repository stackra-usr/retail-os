/**
 * Stackra file contract:
 * Purpose: Refuse a refund beyond remaining tender or units.
 * Boundary: stable refusal code `return_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The return exceeds the original sale. */
export class ReturnRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
