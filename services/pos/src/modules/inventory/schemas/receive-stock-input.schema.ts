/**
 * Stackra file contract:
 * Purpose: Input for receiving units of one SKU at one store.
 * Boundary: quantity is a positive whole number.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema, Str } from "@stackra/validation";

/** Documents the ReceiveStockInput declaration in this file. */
export class ReceiveStockInput extends Schema {
  /** Documents the ReceiveStockInput sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Documents the ReceiveStockInput quantity declaration in this file. */
  @Int({ min: 1 })
  quantity!: number;

  /** Documents the ReceiveStockInput storeId declaration in this file. */
  storeId!: PublicId<"sto">;
}
