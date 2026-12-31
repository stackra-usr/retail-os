/**
 * Stackra file contract:
 * Purpose: Persist a supplier for purchasing.
 * Boundary: tenant-owned supplier. Only approved suppliers may receive orders.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** Documents the Supplier declaration in this file. */
@Index(["name"], { unique: true })
export class Supplier extends Model.with(HasPublicId("sup"), BelongsToTenant, Timestamps) {
  /** Documents the Supplier name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** `pending`, `approved` or `blocked`. */
  status = "pending";
}
