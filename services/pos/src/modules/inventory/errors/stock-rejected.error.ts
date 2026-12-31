/**
 * Stackra file contract:
 * Purpose: Refuse a stock receive, transfer or count that cannot be posted.
 * Boundary: stable refusal code `stock_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The stock change cannot be posted. */
export class StockRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
