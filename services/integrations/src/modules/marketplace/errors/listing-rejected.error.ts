/**
 * Stackra file contract:
 * Purpose: Refuse a listing that is unpublished, unreviewed or suspended.
 * Boundary: stable refusal code `listing_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The listing cannot be used. */
export class ListingRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
