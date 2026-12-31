/**
 * Stackra file contract:
 * Purpose: Persist one balanced journal line.
 * Boundary: tenant-owned ledger line. Currency is explicit.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { AppendOnly, HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One ledger line. */
@Index(["journalId"])
export class LedgerEntry extends Model.with(
  HasPublicId("led"),
  BelongsToTenant,
  Timestamps,
  AppendOnly,
) {
  /** Journal that must balance. */
  @Str({ max: 40 })
  journalId!: string;

  /** Documents the LedgerEntry account declaration in this file. */
  @Str({ max: 32 })
  account!: string;

  /** Documents the LedgerEntry currency declaration in this file. */
  @Str({ max: 3 })
  currency!: string;

  /** Signed minor units. */
  @Int
  signedMinor!: number;
}
