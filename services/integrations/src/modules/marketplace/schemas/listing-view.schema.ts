/**
 * Stackra file contract:
 * Purpose: Public listing view.
 * Boundary: published catalog fields.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** One published listing. */
export class ListingView extends Schema {
  @Int({ min: 0 })
  major!: number;

  listingId!: string;

  appKey!: string;

  name!: string;

  shelf!: string;

  scopes!: string;
}
