/**
 * Stackra file contract:
 * Purpose: Refuse invitation acceptance that is expired, reused, revoked or for another recipient.
 * Boundary: stable refusal code `invitation_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The invitation cannot be accepted. */
export class InvitationRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
