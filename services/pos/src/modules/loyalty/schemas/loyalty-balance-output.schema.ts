/**
 * Stackra file contract:
 * Purpose: Loyalty balance after an earn or redeem.
 * Boundary: remaining points.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Documents the LoyaltyBalanceOutput declaration in this file. */
export class LoyaltyBalanceOutput extends Schema {
  /** Documents the LoyaltyBalanceOutput points declaration in this file. */
  @Int({ min: 0 })
  points!: number;

  /** Documents the LoyaltyBalanceOutput accountId declaration in this file. */
  accountId!: string;
}
