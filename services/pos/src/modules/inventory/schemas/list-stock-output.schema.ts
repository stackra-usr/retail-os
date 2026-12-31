/**
 * Stackra file contract:
 * Purpose: Stock list for one store.
 * Boundary: stock of the granted store.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { StockView } from "#modules/inventory/schemas/stock-view.schema";

/** Documents the ListStockOutput declaration in this file. */
export class ListStockOutput extends Schema {
  /** Documents the ListStockOutput levels declaration in this file. */
  levels!: StockView[];
}
