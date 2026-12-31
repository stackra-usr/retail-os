/**
 * Stackra file contract:
 * Purpose: Persist an append-only sale audit row with ids only.
 * Boundary: tenant-owned audit. No titles or payment secrets.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { AppendOnly, HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One sale audit fact. */
@Index(["saleId"])
export class SaleAudit extends Model.with(
  HasPublicId("sau"),
  BelongsToTenant,
  Timestamps,
  AppendOnly,
) {
  /** Documents the SaleAudit actionKey declaration in this file. */
  @Str({ max: 64 })
  actionKey!: string;

  /** Documents the SaleAudit saleId declaration in this file. */
  saleId!: PublicId<"sal">;

  /** Actor user id. */
  actorUserId!: PublicId<"usr">;
}
