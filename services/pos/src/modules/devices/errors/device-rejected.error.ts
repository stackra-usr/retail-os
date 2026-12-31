/**
 * Stackra file contract:
 * Purpose: Refuse till enrollment, switch or resume when the device or PIN check fails.
 * Boundary: stable refusal code `device_rejected`.
 * Runtime: isomorphic
 * Governing contract: ADR 0140, ADR 0294
 */
import { ErrorKind, Refusal } from "@stackra/errors";

/** The till cannot be used. */
export class DeviceRejectedError extends Refusal({
  kind: ErrorKind.FailedPrecondition,
  retryable: false,
}) {}
