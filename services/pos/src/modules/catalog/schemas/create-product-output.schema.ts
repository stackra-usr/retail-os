/**
 * Stackra file contract:
 * Purpose: Result of creating a product.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the CreateProductOutput declaration in this file. */
export class CreateProductOutput extends Schema {
  /** Documents the CreateProductOutput productId declaration in this file. */
  productId!: string;

  /** Documents the CreateProductOutput sku declaration in this file. */
  sku!: string;
}
