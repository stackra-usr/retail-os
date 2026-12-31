/**
 * Stackra file contract:
 * Purpose: Persist a committed sale outbox row with ids only.
 * Boundary: tenant-owned outbox. Delivery happens after commit.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One sale outbox event. */
@Index(["saleId"], { unique: true })
export class SaleOutbox extends Model.with(HasPublicId("sox"), BelongsToTenant, Timestamps) {
  /** Documents the SaleOutbox eventName declaration in this file. */
  @Str({ max: 64 })
  eventName = "sale.completed";

  /** Documents the SaleOutbox saleId declaration in this file. */
  saleId!: PublicId<"sal">;

  /** Documents the SaleOutbox storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
