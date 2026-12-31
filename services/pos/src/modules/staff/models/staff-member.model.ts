/**
 * Stackra file contract:
 * Purpose: Persist a staff member bound to a verified issuer and subject.
 * Boundary: tenant-owned staff record. Email is personal data.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294, ADR 0189
 */
import { Duration } from "@stackra/contracts";
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Retention, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One staff member of the current organization. */
@Index(["userId"], { unique: true })
@Index(["issuer", "subject"], { unique: true })
@Index(["status"])
export class StaffMember extends Model.with(
  HasPublicId("stf"),
  BelongsToTenant,
  Timestamps,
  Retention({ keep: Duration.days(3650), basis: "createdAt", policy: "hard" }),
) {
  /** Identity provider issuer. */
  @Str({ max: 200 })
  issuer!: string;

  /** Identity provider subject. */
  @Str({ max: 200 })
  subject!: string;

  /** Verified email of the staff member. */
  @Str({ max: 200 })
  email!: string;

  /** Stable Stackra user id from the verified session. */
  userId!: PublicId<"usr">;

  /** Documents the StaffMember role declaration in this file. */
  role = "cashier";

  /** `active` or `disabled`. */
  status = "active";
}
