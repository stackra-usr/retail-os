/**
 * Stackra file contract:
 * Purpose: Persist a stock transfer between two stores.
 * Boundary: tenant-owned transfer. Both stores must be authorized.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One stock transfer. */
@Index(["fromStoreId", "toStoreId"])
export class StockTransfer extends Model.with(HasPublicId("xfr"), BelongsToTenant, Timestamps) {
  /** Documents the StockTransfer sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Documents the StockTransfer quantity declaration in this file. */
  @Int({ min: 1 })
  quantity = 1;

  /** Documents the StockTransfer fromStoreId declaration in this file. */
  fromStoreId!: PublicId<"sto">;

  /** Documents the StockTransfer toStoreId declaration in this file. */
  toStoreId!: PublicId<"sto">;

  /** `posted` after commit. */
  state = "posted";
}
