/**
 * Stackra file contract:
 * Purpose: Result of submitting a listing.
 * Boundary: ids and status.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Submitted listing. */
export class SubmitListingOutput extends Schema {
  listingId!: string;

  status!: string;
}
