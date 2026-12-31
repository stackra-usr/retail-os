/**
 * Stackra file contract:
 * Purpose: Persist a price and tax snapshot for one sale line.
 * Boundary: tenant-owned line. Values are copied at commit.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One sale line snapshot. */
@Index(["saleId"])
export class SaleLine extends Model.with(HasPublicId("sln"), BelongsToTenant, Timestamps) {
  /** Documents the SaleLine sku declaration in this file. */
  @Str({ max: 64 })
  sku!: string;

  /** Documents the SaleLine quantity declaration in this file. */
  @Int({ min: 1 })
  quantity!: number;

  /** Snapshot unit price in minor units. */
  @Int({ min: 0 })
  priceMinor!: number;

  /** Snapshot line amount in minor units. */
  @Int({ min: 0 })
  amountMinor!: number;

  /** Snapshot included tax in minor units. */
  @Int({ min: 0 })
  taxMinor!: number;

  /** Documents the SaleLine saleId declaration in this file. */
  saleId!: PublicId<"sal">;
}
