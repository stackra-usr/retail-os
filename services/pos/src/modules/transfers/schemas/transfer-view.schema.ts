/**
 * Stackra file contract:
 * Purpose: One stock transfer as lists read it.
 * Boundary: stores, SKU and quantity.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** One transfer row. */
export class TransferView extends Schema {
  /** Units moved. */
  @Int({ min: 1 })
  quantity!: number;

  /** Transfer id. */
  transferId!: string;

  /** Store that sent the units. */
  fromStoreId!: string;

  /** Store that received the units. */
  toStoreId!: string;

  /** SKU moved. */
  sku!: string;

  /** `posted` after commit. */
  state!: string;
}
