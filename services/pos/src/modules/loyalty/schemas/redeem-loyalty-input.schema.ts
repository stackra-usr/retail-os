/**
 * Stackra file contract:
 * Purpose: Input for redeeming loyalty points.
 * Boundary: customer and positive points.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema } from "@stackra/validation";

/** Documents the RedeemLoyaltyInput declaration in this file. */
export class RedeemLoyaltyInput extends Schema {
  /** Documents the RedeemLoyaltyInput points declaration in this file. */
  @Int({ min: 1 })
  points!: number;

  /** Documents the RedeemLoyaltyInput customerId declaration in this file. */
  customerId!: PublicId<"cus">;
}
