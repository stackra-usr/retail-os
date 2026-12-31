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
  /** Event name. */
  @Str({ max: 64 })
  eventName = "sale.completed";

  /** Sale id. */
  saleId!: PublicId<"sal">;

  /** Store id. */
  storeId!: PublicId<"sto">;
}
