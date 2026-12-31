/**
 * Stackra file contract:
 * Purpose: Refuse a catalog scan or product write that cannot be completed.
 * Boundary: stable refusal code `product_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The product cannot be scanned or sold. */
export class ProductRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
