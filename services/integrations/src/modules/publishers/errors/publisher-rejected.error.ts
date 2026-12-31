/**
 * Stackra file contract:
 * Purpose: Refuse a publisher submission that fails ownership or review rules.
 * Boundary: stable refusal code `publisher_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The publisher cannot be submitted. */
export class PublisherRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
