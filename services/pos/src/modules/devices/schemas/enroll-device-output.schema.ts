/**
 * Stackra file contract:
 * Purpose: Enrollment result. The device secret is shown once for device secret storage.
 * Boundary: secret returned once; only the hash is stored.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, ShownOnce } from "@stackra/validation";

/** Documents the EnrollDeviceOutput declaration in this file. */
export class EnrollDeviceOutput extends Schema {
  /** Documents the EnrollDeviceOutput secret declaration in this file. */
  @ShownOnce
  secret!: string;

  /** Documents the EnrollDeviceOutput deviceId declaration in this file. */
  deviceId!: string;
}
