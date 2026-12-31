/**
 * Stackra file contract:
 * Purpose: Refuse consent that includes unknown scopes or lacks merchant approval.
 * Boundary: stable refusal code `consent_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** Consent cannot be granted. */
export class ConsentRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
