/**
 * Stackra file contract:
 * Purpose: Result of creating a promotion.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the CreatePromotionOutput declaration in this file. */
export class CreatePromotionOutput extends Schema {
  /** Documents the CreatePromotionOutput promotionId declaration in this file. */
  promotionId!: string;
}
