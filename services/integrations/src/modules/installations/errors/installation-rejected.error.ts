/**
 * Stackra file contract:
 * Purpose: Refuse an installation that is revoked, missing consent or unauthorized.
 * Boundary: stable refusal code `installation_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The installation cannot proceed. */
export class InstallationRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
