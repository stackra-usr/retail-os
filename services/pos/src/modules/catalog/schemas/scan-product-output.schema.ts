/**
 * Stackra file contract:
 * Purpose: Authoritative scan result.
 * Boundary: catalog price and current stock.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Documents the ScanProductOutput declaration in this file. */
export class ScanProductOutput extends Schema {
  /** Documents the ScanProductOutput priceMinor declaration in this file. */
  @Int({ min: 0 })
  priceMinor!: number;

  /** Documents the ScanProductOutput taxMinor declaration in this file. */
  @Int({ min: 0 })
  taxMinor!: number;

  /** Documents the ScanProductOutput onHand declaration in this file. */
  @Int({ min: 0 })
  onHand!: number;

  /** Documents the ScanProductOutput sku declaration in this file. */
  sku!: string;

  /** Documents the ScanProductOutput name declaration in this file. */
  name!: string;
}
