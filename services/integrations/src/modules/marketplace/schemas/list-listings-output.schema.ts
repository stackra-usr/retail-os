/**
 * Stackra file contract:
 * Purpose: Published listings for one shelf.
 * Boundary: reviewed listings only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { ListingView } from "#modules/marketplace/schemas/listing-view.schema";

/** Documents the ListListingsOutput declaration in this file. */
export class ListListingsOutput extends Schema {
  /** Documents the ListListingsOutput listings declaration in this file. */
  listings!: ListingView[];
}
