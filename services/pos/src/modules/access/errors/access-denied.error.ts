/**
 * Stackra file contract:
 * Purpose: Refuse a business operation when staff authorization cannot be established.
 * Boundary: stable refusal code `access_denied`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** Authorization failed closed. */
export class AccessDeniedError extends Refusal({
  kind: ErrorKind.Forbidden,
  retryable: false,
}) {}
