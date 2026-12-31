/**
 * Stackra file contract:
 * Purpose: Persist one merchant organization per tenant.
 * Boundary: tenant-owned organization record. No transport.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { Duration } from "@stackra/contracts";
import { HasPublicId, Index, Model, Retention, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** A merchant organization owned by the current tenant. */
@Index(["status"])
export class Organization extends Model.with(
  HasPublicId("org"),
  BelongsToTenant,
  Timestamps,
  Retention({ keep: Duration.days(3650), basis: "createdAt", policy: "hard" }),
) {
  /** Documents the Organization name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** `active` until the organization is suspended. */
  status = "active";
}
