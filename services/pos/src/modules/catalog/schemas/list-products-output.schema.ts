/**
 * Stackra file contract:
 * Purpose: Catalog list for one store.
 * Boundary: products the caller may sell or manage.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { ProductView } from "#modules/catalog/schemas/product-view.schema";

/** Documents the ListProductsOutput declaration in this file. */
export class ListProductsOutput extends Schema {
  /** Documents the ListProductsOutput products declaration in this file. */
  products!: ProductView[];
}
