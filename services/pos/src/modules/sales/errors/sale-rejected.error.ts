/**
 * Stackra file contract:
 * Purpose: Refuse a cash sale that fails stock, tender, shift or catalog checks.
 * Boundary: stable refusal code `sale_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The sale cannot be finalized. */
export class SaleRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
