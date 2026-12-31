/**
 * Stackra file contract:
 * Purpose: Input for reviewing a listing.
 * Boundary: listing id and decision.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema, Str } from "@stackra/validation";

/** Review one listing. */
export class ReviewListingInput extends Schema {
  @Str({ max: 20 })
  status!: string;

  listingId!: PublicId<"lst">;
}
