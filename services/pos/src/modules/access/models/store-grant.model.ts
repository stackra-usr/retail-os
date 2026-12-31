/**
 * Stackra file contract:
 * Purpose: Persist a store-scoped staff grant.
 * Boundary: tenant-owned grant. An empty store id means organization-wide owner access.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { Duration } from "@stackra/contracts";
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Retention, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";

/** One staff grant for a store or the whole organization. */
@Index(["userId", "storeId"])
@Index(["userId", "active"])
export class StoreGrant extends Model.with(
  HasPublicId("grn"),
  BelongsToTenant,
  Timestamps,
  Retention({ keep: Duration.days(3650), basis: "createdAt", policy: "hard" }),
) {
  /** Staff user id. */
  userId!: PublicId<"usr">;

  /** Store public id, or empty for organization-wide owner access. */
  storeId = "";

  /** Role this grant carries. */
  role = "cashier";

  /** Whether the grant currently authorizes access. */
  active = true;
}
