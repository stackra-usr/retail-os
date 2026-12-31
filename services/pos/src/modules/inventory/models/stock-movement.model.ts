/**
 * Stackra file contract:
 * Purpose: Persist an append-only stock movement.
 * Boundary: tenant-owned movement. Sale and refund quantities stay separate.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { AppendOnly, HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One stock movement. */
@Index(["saleId"])
@Index(["storeId", "sku"])
export class StockMovement extends Model.with(
  HasPublicId("smv"),
  BelongsToTenant,
  Timestamps,
  AppendOnly,
) {
  /** Documents the StockMovement sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Signed unit change. */
  @Int
  delta!: number;

  /** Why the stock moved. */
  @Str({ max: 32 })
  reason!: string;

  /** Store whose stock changed. */
  storeId!: PublicId<"sto">;

  /** Sale that caused the movement, if any. */
  saleId = "";
}
