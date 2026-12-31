/**
 * Stackra file contract:
 * Purpose: Input that names one device.
 * Boundary: device id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Documents the DeviceIdInput declaration in this file. */
export class DeviceIdInput extends Schema {
  /** Documents the DeviceIdInput deviceId declaration in this file. */
  deviceId!: PublicId<"dev">;
}
