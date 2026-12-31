/**
 * Stackra file contract:
 * Purpose: Device state after lock or revocation.
 * Boundary: state only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Device state. */
export class DeviceStateOutput extends Schema {
  deviceId!: string;

  state!: string;

  locked!: boolean;
}
