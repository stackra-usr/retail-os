/**
 * Stackra file contract:
 * Purpose: Input for scanning a barcode.
 * Boundary: barcode and store only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema, Str } from "@stackra/validation";

/** Scan one barcode. */
export class ScanProductInput extends Schema {
  /** Documents the ScanProductInput barcode declaration in this file. */
  @Str({ max: 64 })
  barcode!: string;

  /** Store whose stock is quoted. */
  storeId!: PublicId<"sto">;
}
