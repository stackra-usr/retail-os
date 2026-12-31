/**
 * Stackra file contract:
 * Purpose: Persist the last applied sequence of one enrolled device.
 * Boundary: tenant-owned cursor. Gaps are refused until recovered.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int } from "@stackra/validation";

/** One device sequence cursor. */
@Index(["deviceId"], { unique: true })
export class DeviceCursor extends Model.with(HasPublicId("dcr"), BelongsToTenant, Timestamps) {
  /** Last applied sequence. */
  @Int({ min: 0 })
  lastSequence = 0;

  /** Device whose queue this cursor tracks. */
  deviceId!: PublicId<"dev">;
}
