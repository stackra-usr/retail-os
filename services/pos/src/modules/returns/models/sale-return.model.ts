/**
 * Stackra file contract:
 * Purpose: Persist a refund separately from restocked units.
 * Boundary: tenant-owned return. Money refunded and units restocked are independent.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int } from "@stackra/validation";

/** One sale return. */
@Index(["saleId"])
export class SaleReturn extends Model.with(HasPublicId("rtn"), BelongsToTenant, Timestamps) {
  /** Documents the SaleReturn unitsRestocked declaration in this file. */
  @Int({ min: 0 })
  unitsRestocked = 0;

  /** Money refunded in minor units. */
  @Int({ min: 0 })
  refundMinor = 0;

  /** Documents the SaleReturn saleId declaration in this file. */
  saleId!: PublicId<"sal">;
}
