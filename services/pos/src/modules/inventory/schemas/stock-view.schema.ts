/**
 * Stackra file contract:
 * Purpose: One stock level as lists read it.
 * Boundary: SKU and on-hand units.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** One stock row. */
export class StockView extends Schema {
  /** Documents the StockView onHand declaration in this file. */
  @Int({ min: 0 })
  onHand!: number;

  /** Documents the StockView version declaration in this file. */
  @Int({ min: 0 })
  version!: number;

  /** Documents the StockView sku declaration in this file. */
  sku!: string;
}
