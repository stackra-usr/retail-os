/**
 * Stackra file contract:
 * Purpose: Persist a customer's loyalty point balance.
 * Boundary: tenant-owned account. Redemption cannot exceed the balance.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int } from "@stackra/validation";

/** One loyalty account. */
@Index(["customerId"], { unique: true })
export class LoyaltyAccount extends Model.with(HasPublicId("lya"), BelongsToTenant, Timestamps) {
  /** Documents the LoyaltyAccount points declaration in this file. */
  @Int({ min: 0 })
  points = 0;

  /** Customer who owns the account. */
  customerId!: PublicId<"cus">;
}
