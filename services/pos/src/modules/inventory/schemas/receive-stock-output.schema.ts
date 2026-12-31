/**
 * Stackra file contract:
 * Purpose: Result of receiving stock.
 * Boundary: resulting on-hand units.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Documents the ReceiveStockOutput declaration in this file. */
export class ReceiveStockOutput extends Schema {
  /** Documents the ReceiveStockOutput onHand declaration in this file. */
  @Int({ min: 0 })
  onHand!: number;

  /** Documents the ReceiveStockOutput sku declaration in this file. */
  sku!: string;
}
