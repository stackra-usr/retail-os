/**
 * Stackra file contract:
 * Purpose: Refuse an unbalanced journal.
 * Boundary: stable refusal code `ledger_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The journal cannot be posted. */
export class LedgerRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
