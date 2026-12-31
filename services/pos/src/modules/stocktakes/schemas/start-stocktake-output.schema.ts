/**
 * Stackra file contract:
 * Purpose: Result of starting a stocktake.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the StartStocktakeOutput declaration in this file. */
export class StartStocktakeOutput extends Schema {
  /** Documents the StartStocktakeOutput stocktakeId declaration in this file. */
  stocktakeId!: string;
}
