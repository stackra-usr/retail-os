/**
 * Stackra file contract:
 * Purpose: Enrollment result. The device secret is shown once for device secret storage.
 * Boundary: secret returned once; only the hash is stored.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, ShownOnce } from "@stackra/validation";

/** Enrolled till. */
export class EnrollDeviceOutput extends Schema {
  @ShownOnce
  secret!: string;

  deviceId!: string;
}
