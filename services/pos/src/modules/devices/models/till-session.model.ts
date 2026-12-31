/**
 * Stackra file contract:
 * Purpose: Persist the current staff member working a shared till.
 * Boundary: tenant-owned till session. Cleared on switch, lock and device revocation.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";

/** Who is working a till, and whether the till is locked. */
@Index(["deviceId"], { unique: true })
export class TillSession extends Model.with(HasPublicId("tls"), BelongsToTenant, Timestamps) {
  /** Documents the TillSession deviceId declaration in this file. */
  deviceId!: PublicId<"dev">;

  /** Staff member currently working the till; empty when locked or cleared. */
  staffUserId = "";

  /** Whether the till is idle-locked. */
  locked = true;

  /** Last staff activity. */
  lastActivityAt!: Date;
}
