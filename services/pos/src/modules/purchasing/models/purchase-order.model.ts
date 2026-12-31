/**
 * Stackra file contract:
 * Purpose: Persist a purchase order for one SKU at one store.
 * Boundary: tenant-owned order. Received units cannot exceed ordered units.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One purchase order. */
@Index(["storeId", "state"])
export class PurchaseOrder extends Model.with(HasPublicId("por"), BelongsToTenant, Timestamps) {
  /** Documents the PurchaseOrder sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Documents the PurchaseOrder ordered declaration in this file. */
  @Int({ min: 1 })
  ordered = 1;

  /** Documents the PurchaseOrder received declaration in this file. */
  @Int({ min: 0 })
  received = 0;

  /** Supplier of the order. */
  supplierId!: PublicId<"sup">;

  /** Store that will receive the units. */
  storeId!: PublicId<"sto">;

  /** `open` or `closed`. */
  state = "open";
}
