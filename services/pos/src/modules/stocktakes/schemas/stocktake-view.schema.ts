/**
 * Stackra file contract:
 * Purpose: One stocktake as lists read it.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** One stocktake row. */
export class StocktakeView extends Schema {
  /** Identifier of the stocktake being listed. */
  stocktakeId!: string;

  /** Store being counted. */
  storeId!: string;

  /** `open` or `posted`. */
  state!: string;
}
