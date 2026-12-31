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
  /** Action key. */
  @Str({ max: 64 })
  actionKey!: string;

  /** Sale id. */
  saleId!: PublicId<"sal">;

  /** Actor user id. */
  actorUserId!: PublicId<"usr">;
}
