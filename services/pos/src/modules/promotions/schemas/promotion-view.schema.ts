/**
 * Stackra file contract:
 * Purpose: One promotion as lists read it.
 * Boundary: code, window and discount.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** One promotion row. */
export class PromotionView extends Schema {
  /** Documents the PromotionView discountMinor declaration in this file. */
  @Int({ min: 0 })
  discountMinor!: number;

  /** Documents the PromotionView promotionId declaration in this file. */
  promotionId!: string;

  /** Documents the PromotionView code declaration in this file. */
  code!: string;

  /** Documents the PromotionView name declaration in this file. */
  name!: string;

  /** Documents the PromotionView activeNow declaration in this file. */
  activeNow!: boolean;
}
