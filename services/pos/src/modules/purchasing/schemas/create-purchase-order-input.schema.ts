/**
 * Stackra file contract:
 * Purpose: Input for creating a purchase order.
 * Boundary: supplier, store, SKU and quantity.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema, Str } from "@stackra/validation";

/** Create one purchase order. */
export class CreatePurchaseOrderInput extends Schema {
  /** Documents the CreatePurchaseOrderInput sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Documents the CreatePurchaseOrderInput ordered declaration in this file. */
  @Int({ min: 1 })
  ordered!: number;

  /** Documents the CreatePurchaseOrderInput supplierId declaration in this file. */
  supplierId!: PublicId<"sup">;

  /** Documents the CreatePurchaseOrderInput storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
