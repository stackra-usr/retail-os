/**
 * Stackra file contract:
 * Purpose: Input for earning loyalty points.
 * Boundary: customer and positive points.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema } from "@stackra/validation";

/** Documents the EarnLoyaltyInput declaration in this file. */
export class EarnLoyaltyInput extends Schema {
  /** Documents the EarnLoyaltyInput points declaration in this file. */
  @Int({ min: 1 })
  points!: number;

  /** Documents the EarnLoyaltyInput customerId declaration in this file. */
  customerId!: PublicId<"cus">;
}
