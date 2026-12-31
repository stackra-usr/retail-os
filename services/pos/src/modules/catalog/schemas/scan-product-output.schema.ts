/**
 * Stackra file contract:
 * Purpose: Authoritative scan result.
 * Boundary: catalog price and current stock.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Scanned product. */
export class ScanProductOutput extends Schema {
  @Int({ min: 0 })
  priceMinor!: number;

  @Int({ min: 0 })
  taxMinor!: number;

  @Int({ min: 0 })
  onHand!: number;

  sku!: string;

  name!: string;
}
