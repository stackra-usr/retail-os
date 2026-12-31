/**
 * Stackra file contract:
 * Purpose: Persist a retail customer and marketing consent.
 * Boundary: tenant-owned customer. Email is personal data.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294, ADR 0189
 */
import { Duration } from "@stackra/contracts";
import { HasPublicId, Index, Model, Retention, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One customer of the current organization. */
@Index(["email"], { unique: true })
export class Customer extends Model.with(
  HasPublicId("cus"),
  BelongsToTenant,
  Timestamps,
  Retention({ keep: Duration.days(3650), basis: "createdAt", policy: "hard" }),
) {
  /** Documents the Customer name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** Documents the Customer email declaration in this file. */
  @Str({ max: 200 })
  email!: string;

  /** `granted`, `withdrawn` or `unknown`. */
  marketing = "unknown";

  /** Whether marketing is suppressed. */
  suppressed = false;
}
