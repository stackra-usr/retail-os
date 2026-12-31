/**
 * Stackra file contract:
 * Purpose: Persist a merchant app installation for one store.
 * Boundary: tenant-owned installation. Revocation is terminal. Credential values are never stored.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One store installation. */
@Index(["appKey", "storeId"])
export class Installation extends Model.with(HasPublicId("ins"), BelongsToTenant, Timestamps) {
  /** Documents the Installation appKey declaration in this file. */
  @Str({ max: 64 })
  appKey!: string;

  /** Comma-separated granted scopes. */
  @Str({ max: 200 })
  scopes!: string;

  /** Credential reference, never a token value. */
  @Str({ max: 120 })
  credentialRef = "";

  /** Store of the installation. */
  storeId!: string;

  /** `pending`, `active`, `paused` or `revoked`. */
  state = "pending";
}
