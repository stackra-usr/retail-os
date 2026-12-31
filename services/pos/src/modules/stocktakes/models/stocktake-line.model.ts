/**
 * Stackra file contract:
 * Purpose: Persist one counted SKU on a stocktake.
 * Boundary: tenant-owned line. Uncounted SKUs stay null.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One stocktake line. */
@Index(["stocktakeId", "sku"], { unique: true })
export class StocktakeLine extends Model.with(HasPublicId("stl"), BelongsToTenant, Timestamps) {
  /** Documents the StocktakeLine sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Counted units, or null when uncounted. */
  @Int({ min: 0 })
  counted: number | null = null;

  /** Stock version captured when the count started. */
  @Int({ min: 0 })
  capturedVersion = 0;

  /** Documents the StocktakeLine stocktakeId declaration in this file. */
  stocktakeId!: PublicId<"stt">;
}
