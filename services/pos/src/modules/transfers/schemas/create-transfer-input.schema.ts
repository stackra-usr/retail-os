/**
 * Stackra file contract:
 * Purpose: Input for posting a stock transfer.
 * Boundary: two stores, SKU and quantity.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema, Str } from "@stackra/validation";

/** Create one transfer. */
export class CreateTransferInput extends Schema {
  /** Documents the CreateTransferInput sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Documents the CreateTransferInput quantity declaration in this file. */
  @Int({ min: 1 })
  quantity!: number;

  /** Documents the CreateTransferInput fromStoreId declaration in this file. */
  fromStoreId!: PublicId<"sto">;

  /** Documents the CreateTransferInput toStoreId declaration in this file. */
  toStoreId!: PublicId<"sto">;
}
