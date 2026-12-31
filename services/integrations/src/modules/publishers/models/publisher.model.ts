/**
 * Stackra file contract:
 * Purpose: Persist a marketplace publisher.
 * Boundary: platform catalog row. No credential values.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { Str } from "@stackra/validation";

/** One marketplace publisher. */
@Index(["ownerUserId"])
export class Publisher extends Model.global(HasPublicId("pub"), Timestamps) {
  /** Documents the Publisher name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** Verified owner user id. */
  ownerUserId!: string;

  /** Whether ownership has been verified. */
  verified = false;

  /** Whether the publisher is suspended. */
  suspended = false;
}
