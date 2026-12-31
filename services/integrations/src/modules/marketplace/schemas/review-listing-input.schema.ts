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
  /** Documents the ReviewListingInput status declaration in this file. */
  @Str({ max: 20 })
  status!: string;

  /** Documents the ReviewListingInput listingId declaration in this file. */
  listingId!: PublicId<"lst">;
}
