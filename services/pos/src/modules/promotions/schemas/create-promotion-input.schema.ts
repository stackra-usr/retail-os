/**
 * Stackra file contract:
 * Purpose: Input for creating a promotion.
 * Boundary: code, window and discount. No tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** Create one promotion. */
export class CreatePromotionInput extends Schema {
  /** Documents the CreatePromotionInput code declaration in this file. */
  @Str({ max: 32 })
  code!: string;

  /** Documents the CreatePromotionInput name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** Documents the CreatePromotionInput discountMinor declaration in this file. */
  @Int({ min: 0 })
  discountMinor!: number;

  /** Documents the CreatePromotionInput startsAt declaration in this file. */
  @Int({ min: 0 })
  startsAt!: number;

  /** Documents the CreatePromotionInput endsAt declaration in this file. */
  @Int({ min: 0 })
  endsAt!: number;
}
