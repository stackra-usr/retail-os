/**
 * Stackra file contract:
 * Purpose: Refuse a device sequence that cannot be applied.
 * Boundary: stable refusal code `sync_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The sequence cannot be applied. */
export class SyncRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
