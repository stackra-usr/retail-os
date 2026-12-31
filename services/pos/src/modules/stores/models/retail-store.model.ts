/**
 * Stackra file contract:
 * Purpose: Persist an operating location inside the current tenant.
 * Boundary: tenant-owned store record. No transport.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { Duration } from "@stackra/contracts";
import { HasPublicId, Index, Model, Retention, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One store of the current organization. */
@Index(["status", "createdAt"])
export class RetailStore extends Model.with(
  HasPublicId("sto"),
  BelongsToTenant,
  Timestamps,
  Retention({ keep: Duration.days(3650), basis: "createdAt", policy: "hard" }),
) {
  /** Documents the RetailStore name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** `open`, `closed` or `suspended`. */
  status = "open";
}
