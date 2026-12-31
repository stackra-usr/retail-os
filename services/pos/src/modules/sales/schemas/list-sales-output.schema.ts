/**
 * Stackra file contract:
 * Purpose: Sales list for one store.
 * Boundary: sales of the granted store.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { SaleView } from "#modules/sales/schemas/sale-view.schema";

/** Documents the ListSalesOutput declaration in this file. */
export class ListSalesOutput extends Schema {
  /** Documents the ListSalesOutput sales declaration in this file. */
  sales!: SaleView[];
}
