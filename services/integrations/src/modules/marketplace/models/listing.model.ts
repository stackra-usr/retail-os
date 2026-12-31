/**
 * Stackra file contract:
 * Purpose: Persist a versioned marketplace listing.
 * Boundary: platform catalog row. Review state is explicit.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { Int, Str } from "@stackra/validation";

/** One marketplace listing. */
@Index(["appKey", "major"], { unique: true })
@Index(["status", "shelf"])
export class Listing extends Model.global(HasPublicId("lst"), Timestamps) {
  /** Documents the Listing major declaration in this file. */
  @Int({ min: 0 })
  major = 1;

  /** Stable app key. */
  @Str({ max: 64 })
  appKey!: string;

  /** Documents the Listing name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** `connector`, `app` or `extension`. */
  @Str({ max: 16 })
  shelf = "app";

  /** Comma-separated requested scopes. */
  @Str({ max: 200 })
  scopes = "sales.read";

  /** Publisher that owns the listing. */
  publisherId!: PublicId<"pub">;

  /** `draft`, `review`, `published` or `suspended`. */
  status = "draft";
}
