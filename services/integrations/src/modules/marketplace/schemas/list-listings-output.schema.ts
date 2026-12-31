/**
 * Stackra file contract:
 * Purpose: Published listings for one shelf.
 * Boundary: reviewed listings only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { ListingView } from "#modules/marketplace/schemas/listing-view.schema";

/** Published listings. */
export class ListListingsOutput extends Schema {
  listings!: ListingView[];
}
