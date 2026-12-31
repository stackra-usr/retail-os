/**
 * Stackra file contract:
 * Purpose: Persist the audited first-owner bootstrap of a tenant.
 * Boundary: tenant-owned, insert-only evidence. One record per tenant.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { AppendOnly, HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** Evidence that the first owner was bootstrapped. */
@Index(["tenantId"], { unique: true })
export class BootstrapRecord extends Model.with(
  HasPublicId("bts"),
  BelongsToTenant,
  Timestamps,
  AppendOnly,
) {
  /** Verified owner email at bootstrap. */
  @Str({ max: 200 })
  ownerEmail!: string;

  /** Issuer of the owner account. */
  @Str({ max: 200 })
  issuer!: string;

  /** Subject of the owner account. */
  @Str({ max: 200 })
  subject!: string;

  /** Bootstrapped owner user id. */
  ownerUserId!: PublicId<"usr">;
}
