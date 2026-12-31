/**
 * Stackra file contract:
 * Purpose: Refuse a connection write that cannot be completed.
 * Boundary: stable refusal code `connection_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The connection cannot be saved. */
export class ConnectionRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
