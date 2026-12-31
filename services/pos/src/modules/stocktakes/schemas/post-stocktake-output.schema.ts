/**
 * Stackra file contract:
 * Purpose: Result of posting a stocktake.
 * Boundary: posted and recounted SKU counts.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Documents the PostStocktakeOutput declaration in this file. */
export class PostStocktakeOutput extends Schema {
  /** Documents the PostStocktakeOutput posted declaration in this file. */
  @Int({ min: 0 })
  posted!: number;

  /** Documents the PostStocktakeOutput recount declaration in this file. */
  @Int({ min: 0 })
  recount!: number;

  /** Documents the PostStocktakeOutput stocktakeId declaration in this file. */
  stocktakeId!: string;
}
