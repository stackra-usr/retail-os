/**
 * Stackra file contract:
 * Purpose: Refuse a supplier write that cannot be completed.
 * Boundary: stable refusal code `supplier_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The supplier cannot be saved. */
export class SupplierRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
