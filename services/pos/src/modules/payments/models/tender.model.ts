/**
 * Stackra file contract:
 * Purpose: Persist cash tender for a sale.
 * Boundary: tenant-owned tender. No card data.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** Documents the Tender declaration in this file. */
@Index(["saleId"])
export class Tender extends Model.with(HasPublicId("tnd"), BelongsToTenant, Timestamps) {
  /** Tender method. Cash only in this milestone. */
  @Str({ max: 16 })
  method = "cash";

  /** Amount offered in minor units. */
  @Int({ min: 0 })
  amountMinor!: number;

  /** Change returned in minor units. */
  @Int({ min: 0 })
  changeMinor = 0;

  /** Documents the Tender saleId declaration in this file. */
  saleId!: PublicId<"sal">;
}
