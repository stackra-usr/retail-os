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
  /** Documents the ListingView major declaration in this file. */
  @Int({ min: 0 })
  major!: number;

  /** Documents the ListingView listingId declaration in this file. */
  listingId!: string;

  /** Documents the ListingView appKey declaration in this file. */
  appKey!: string;

  /** Documents the ListingView name declaration in this file. */
  name!: string;

  /** Documents the ListingView shelf declaration in this file. */
  shelf!: string;

  /** Documents the ListingView scopes declaration in this file. */
  scopes!: string;
}
