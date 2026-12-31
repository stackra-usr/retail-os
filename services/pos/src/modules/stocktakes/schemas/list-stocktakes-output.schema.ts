/**
 * Stackra file contract:
 * Purpose: Stocktake list for one store.
 * Boundary: counts of the granted store.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { StocktakeView } from "#modules/stocktakes/schemas/stocktake-view.schema";

/** Stocktakes of one store. */
export class ListStocktakesOutput extends Schema {
  /** Stocktakes of the store. */
  stocktakes!: StocktakeView[];
}
