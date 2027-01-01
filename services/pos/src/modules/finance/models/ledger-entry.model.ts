/**
 * Stackra file contract:
 * Purpose: Persist one balanced journal line as a @stackra/ledger @Journaled append-only model.
 * Boundary: tenant-owned ledger line. Currency is explicit.
 * Runtime: node
 * Governing contract: ADR 0220, ADR 0239, ADR 0294
 */
import { Journaled } from "@stackra/ledger";
import { AppendOnly, HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One ledger line persisted through @stackra/ledger Journal<LedgerEntry>. */
@Index(["journalId"])
@Journaled({
  account: "account",
  amount: "signedMinor",
  reference: "journalId",
  currency: "currency",
})
export class LedgerEntry extends Model.with(
  HasPublicId("led"),
  BelongsToTenant,
  Timestamps,
  AppendOnly,
) {
  /** Journal idempotency reference that must balance. */
  @Str({ max: 40 })
  journalId!: string;

  /** Account code. */
  @Str({ max: 32 })
  account!: string;

  /** ISO 4217 currency code. */
  @Str({ max: 3 })
  currency!: string;

  /** Signed minor units. */
  @Int
  signedMinor!: number;

  /** Why the entry exists. */
  @Str({ max: 32 })
  kind = "journal";

  /** When the journal posting occurred. */
  at!: Date;
}
