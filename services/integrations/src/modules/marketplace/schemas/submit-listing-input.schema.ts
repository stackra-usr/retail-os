/**
 * Stackra file contract:
 * Purpose: Input for submitting a listing for review.
 * Boundary: catalog fields only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema, Str } from "@stackra/validation";

/** Submit one listing. */
export class SubmitListingInput extends Schema {
  /** Documents the SubmitListingInput major declaration in this file. */
  @Int({ min: 0 })
  major!: number;

  /** Documents the SubmitListingInput appKey declaration in this file. */
  @Str({ max: 64 })
  appKey!: string;

  /** Documents the SubmitListingInput name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** Documents the SubmitListingInput shelf declaration in this file. */
  @Str({ max: 16 })
  shelf!: string;

  /** Documents the SubmitListingInput scopes declaration in this file. */
  @Str({ max: 200 })
  scopes!: string;

  /** Documents the SubmitListingInput publisherId declaration in this file. */
  publisherId!: PublicId<"pub">;
}
