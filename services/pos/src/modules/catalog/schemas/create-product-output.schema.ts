/**
 * Stackra file contract:
 * Purpose: Result of creating a product.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Created product. */
export class CreateProductOutput extends Schema {
  productId!: string;

  sku!: string;
}
