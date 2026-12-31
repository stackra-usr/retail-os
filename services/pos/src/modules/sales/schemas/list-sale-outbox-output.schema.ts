/**
 * Stackra file contract:
 * Purpose: Sale outbox list for one store.
 * Boundary: committed events of the granted store.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { SaleOutboxView } from "#modules/sales/schemas/sale-outbox-view.schema";

/** Documents the ListSaleOutboxOutput declaration in this file. */
export class ListSaleOutboxOutput extends Schema {
  /** Documents the ListSaleOutboxOutput events declaration in this file. */
  events!: SaleOutboxView[];
}
