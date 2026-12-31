/**
 * Stackra file contract:
 * Purpose: Input for posting a stocktake.
 * Boundary: stocktake id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Post one stocktake. */
export class PostStocktakeInput extends Schema {
  /** Documents the PostStocktakeInput stocktakeId declaration in this file. */
  stocktakeId!: PublicId<"stt">;
}
