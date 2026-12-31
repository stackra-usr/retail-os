/**
 * Stackra file contract:
 * Purpose: Persist a vendor connection credential reference for one installation.
 * Boundary: tenant-owned connection. Token values are never stored.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One vendor connection. */
@Index(["installationId"], { unique: true })
export class VendorConnection extends Model.with(HasPublicId("vcn"), BelongsToTenant, Timestamps) {
  /** Credential reference, never a token value. */
  @Str({ max: 120 })
  credentialRef!: string;

  /** Installation that owns the connection. */
  installationId!: PublicId<"ins">;

  /** Whether the connection may be used. */
  enabled = true;
}
