/**
 * Stackra file contract:
 * Purpose: Refuse a stocktake that cannot start, count or post.
 * Boundary: stable refusal code `stocktake_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The stocktake cannot change. */
export class StocktakeRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
