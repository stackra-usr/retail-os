/**
 * Stackra file contract:
 * Purpose: Result of submitting a listing.
 * Boundary: ids and status.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the SubmitListingOutput declaration in this file. */
export class SubmitListingOutput extends Schema {
  /** Documents the SubmitListingOutput listingId declaration in this file. */
  listingId!: string;

  /** Documents the SubmitListingOutput status declaration in this file. */
  status!: string;
}
