/**
 * Stackra file contract:
 * Purpose: Persist the store a signed-in staff member selected.
 * Boundary: tenant-owned selection. Rechecked against live grants on every read.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";

/** The store one staff member currently has selected. */
@Index(["userId"], { unique: true })
export class StoreSelection extends Model.with(HasPublicId("sel"), BelongsToTenant, Timestamps) {
  /** Staff user id. */
  userId!: PublicId<"usr">;

  /** Documents the StoreSelection storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
