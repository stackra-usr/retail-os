/**
 * Stackra file contract:
 * Purpose: Refuse opening or closing a shift that fails till or variance rules.
 * Boundary: stable refusal code `shift_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The shift cannot change state. */
export class ShiftRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
