/**
 * Stackra file contract:
 * Purpose: Promotion list.
 * Boundary: promotions of the running tenant.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { PromotionView } from "#modules/promotions/schemas/promotion-view.schema";

/** Documents the ListPromotionsOutput declaration in this file. */
export class ListPromotionsOutput extends Schema {
  /** Documents the ListPromotionsOutput promotions declaration in this file. */
  promotions!: PromotionView[];
}
