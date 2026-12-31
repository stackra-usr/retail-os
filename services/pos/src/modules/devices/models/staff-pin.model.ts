/**
 * Stackra file contract:
 * Purpose: Persist a hashed staff PIN for till switching.
 * Boundary: tenant-owned PIN hash. The PIN digits are never stored.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294, ADR 0361
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One staff PIN hash. */
@Index(["userId"], { unique: true })
export class StaffPin extends Model.with(HasPublicId("pin"), BelongsToTenant, Timestamps) {
  /** SHA-256 of the PIN bound to the staff user. */
  @Str({ max: 64 })
  pinHash!: string;

  /** Staff user who owns the PIN. */
  userId!: PublicId<"usr">;
}
