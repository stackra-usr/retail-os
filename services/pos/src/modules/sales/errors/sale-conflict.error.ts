/**
 * Stackra file contract:
 * Purpose: Refuse a reused request key with a changed payload or a second finalization.
 * Boundary: stable refusal code `sale_conflict`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The sale request conflicts with a prior finalization. */
export class SaleConflictError extends Refusal({
  kind: ErrorKind.Conflict,
  retryable: false,
}) {}
