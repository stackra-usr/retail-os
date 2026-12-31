/**
 * Stackra file contract:
 * Purpose: Result of recording a count.
 * Boundary: counted units.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Documents the CountStocktakeOutput declaration in this file. */
export class CountStocktakeOutput extends Schema {
  /** Documents the CountStocktakeOutput counted declaration in this file. */
  @Int({ min: 0 })
  counted!: number;

  /** Documents the CountStocktakeOutput sku declaration in this file. */
  sku!: string;
}
