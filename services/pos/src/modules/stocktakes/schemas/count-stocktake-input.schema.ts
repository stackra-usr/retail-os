/**
 * Stackra file contract:
 * Purpose: Input for recording one counted SKU.
 * Boundary: stocktake, SKU and counted units.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema, Str } from "@stackra/validation";

/** Count one SKU. */
export class CountStocktakeInput extends Schema {
  /** Documents the CountStocktakeInput sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Documents the CountStocktakeInput counted declaration in this file. */
  @Int({ min: 0 })
  counted!: number;

  /** Documents the CountStocktakeInput stocktakeId declaration in this file. */
  stocktakeId!: PublicId<"stt">;
}
