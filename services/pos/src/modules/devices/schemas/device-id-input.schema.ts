/**
 * Stackra file contract:
 * Purpose: Input that names one device.
 * Boundary: device id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** One device. */
export class DeviceIdInput extends Schema {
  deviceId!: PublicId<"dev">;
}
