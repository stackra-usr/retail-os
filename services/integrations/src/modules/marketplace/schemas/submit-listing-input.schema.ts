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
  @Int({ min: 0 })
  major!: number;

  @Str({ max: 64 })
  appKey!: string;

  @Str({ max: 120 })
  name!: string;

  @Str({ max: 16 })
  shelf!: string;

  @Str({ max: 200 })
  scopes!: string;

  publisherId!: PublicId<"pub">;
}
