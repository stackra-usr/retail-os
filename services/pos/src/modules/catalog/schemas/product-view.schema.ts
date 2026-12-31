/**
 * Stackra file contract:
 * Purpose: One catalog product as the till and dashboard read it.
 * Boundary: trusted catalog fields and current stock.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** One listed product. */
export class ProductView extends Schema {
  /** Documents the ProductView priceMinor declaration in this file. */
  @Int({ min: 0 })
  priceMinor!: number;

  /** Documents the ProductView taxBps declaration in this file. */
  @Int({ min: 0 })
  taxBps!: number;

  /** Documents the ProductView onHand declaration in this file. */
  @Int({ min: 0 })
  onHand!: number;

  /** Documents the ProductView productId declaration in this file. */
  productId!: string;

  /** Documents the ProductView sku declaration in this file. */
  sku!: string;

  /** Documents the ProductView barcode declaration in this file. */
  barcode!: string;

  /** Documents the ProductView name declaration in this file. */
  name!: string;

  /** Documents the ProductView active declaration in this file. */
  active!: boolean;
}
