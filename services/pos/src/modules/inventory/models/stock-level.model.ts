/**
 * Stackra file contract:
 * Purpose: Persist on-hand units for one SKU at one store.
 * Boundary: tenant-owned stock row. Version increments on every movement.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** On-hand stock for one store SKU. */
@Index(["storeId", "sku"], { unique: true })
export class StockLevel extends Model.with(HasPublicId("stk"), BelongsToTenant, Timestamps) {
  /** Documents the StockLevel sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Units on hand. */
  @Int({ min: 0 })
  onHand = 0;

  /** Optimistic version locked during checkout. */
  @Int({ min: 0 })
  version = 0;

  /** Store that holds the units. */
  storeId!: PublicId<"sto">;
}
