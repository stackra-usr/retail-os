/**
 * Stackra file contract:
 * Purpose: Input for creating a catalog product and opening stock.
 * Boundary: trusted catalog data. No tenant id.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema, Str } from "@stackra/validation";

/** Create one product. */
export class CreateProductInput extends Schema {
  /** Tax-inclusive unit price. */
  @Int({ min: 0 })
  priceMinor!: number;

  /** Inclusive tax rate. */
  @Int({
    min: 0,
    max: 10_000,
  })
  taxBps!: number;

  /** Opening stock at the store. */
  @Int({ min: 0 })
  onHand!: number;

  /** Documents the CreateProductInput sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Documents the CreateProductInput barcode declaration in this file. */
  @Str({ max: 64 })
  barcode!: string;

  /** Documents the CreateProductInput name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** Store that receives opening stock. */
  storeId!: PublicId<"sto">;
}
