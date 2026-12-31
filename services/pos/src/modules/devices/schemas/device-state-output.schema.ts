/**
 * Stackra file contract:
 * Purpose: Device state after lock or revocation.
 * Boundary: state only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the DeviceStateOutput declaration in this file. */
export class DeviceStateOutput extends Schema {
  /** Documents the DeviceStateOutput deviceId declaration in this file. */
  deviceId!: string;

  /** Documents the DeviceStateOutput state declaration in this file. */
  state!: string;

  /** Documents the DeviceStateOutput locked declaration in this file. */
  locked!: boolean;
}
