/**
 * Stackra file contract:
 * Purpose: Persist a single-use expiring invitation tied to a verified recipient.
 * Boundary: tenant-owned invitation. Token material is stored only as a hash.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294, ADR 0189
 */
import { Duration } from "@stackra/contracts";
import { HasPublicId, Index, Model, Retention, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** An invitation for one verified recipient. */
@Index(["tokenHash"], { unique: true })
@Index(["recipient", "status"])
@Index(["expiresAt"])
export class Invitation extends Model.with(
  HasPublicId("sinv"),
  BelongsToTenant,
  Timestamps,
  Retention({ keep: Duration.days(90), basis: "expiresAt", policy: "hard" }),
) {
  /** Verified recipient email. */
  @Str({ max: 200 })
  recipient!: string;

  /** SHA-256 of the single-use token. */
  @Str({ max: 64 })
  tokenHash!: string;

  /** Role the invitation grants. */
  role = "cashier";

  /** Store ids the invitation covers; empty means every store for an owner. */
  storeIds: string[] = [];

  /** `pending`, `used` or `revoked`. */
  status = "pending";

  /** Instant after which the invitation cannot be accepted. */
  expiresAt!: Date;
}
