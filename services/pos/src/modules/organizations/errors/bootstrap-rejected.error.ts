/**
 * Stackra file contract:
 * Purpose: Refuse a second owner bootstrap or a bootstrap without a verified actor.
 * Boundary: stable refusal code `bootstrap_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** Bootstrap cannot proceed. */
export class BootstrapRejectedError extends Refusal({
  kind: ErrorKind.Conflict,
  retryable: false,
}) {}
