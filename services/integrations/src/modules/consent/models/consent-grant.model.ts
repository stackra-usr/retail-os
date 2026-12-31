/**
 * Stackra file contract:
 * Purpose: Persist store-level merchant consent for one app release.
 * Boundary: tenant-owned grant. New scopes or a new major version need a new grant.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One store consent grant. */
@Index(["appKey", "storeId", "major"])
export class ConsentGrant extends Model.with(HasPublicId("cns"), BelongsToTenant, Timestamps) {
  /** Major version consented. */
  @Int({ min: 0 })
  major = 1;

  /** Documents the ConsentGrant appKey declaration in this file. */
  @Str({ max: 64 })
  appKey!: string;

  /** Comma-separated consented scopes. */
  @Str({ max: 200 })
  scopes!: string;

  /** Store that granted consent. */
  storeId!: string;

  /** Whether the grant is current. */
  active = true;
}
