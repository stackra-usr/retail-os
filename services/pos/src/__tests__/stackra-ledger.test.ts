/**
 * Stackra file contract:
 * Purpose: Verify finance LedgerEntry and LedgerService wiring onto @stackra/ledger.
 * Boundary: unit tests only. No database or network.
 * Runtime: node (vitest)
 * Governing contract: ADR 0220, ADR 0294
 */
import { describe, expect, it } from "@stackra/testing";
import { Journaled, UnbalancedPostingError } from "@stackra/ledger";
import { LedgerEntry } from "#modules/finance/models/ledger-entry.model";
import { LedgerService } from "#modules/finance/services/ledger.service";

describe("POS finance ledger via @stackra/ledger", () => {
  it("declares @Journaled metadata on LedgerEntry", () => {
    expect(Journaled.on(LedgerEntry)).toEqual({
      account: "account",
      amount: "signedMinor",
      reference: "journalId",
      currency: "currency",
    });
  });

  it("builds balanced JournalLine postings in EGP and rejects unbalanced ones", () => {
    const ledger = new LedgerService();
    const at = new Date("2027-01-01T00:00:00.000Z");
    const lines = ledger.toJournalLines(
      "jrn_001",
      "EGP",
      [
        { account: "cash", signedMinor: 11_400 },
        { account: "revenue", signedMinor: -10_000 },
        { account: "vat_payable", signedMinor: -1400 },
      ],
      "sale",
      at,
    );
    expect(lines).toHaveLength(3);
    expect(lines[0]).toEqual({
      account: "cash",
      amount: 11_400,
      kind: "sale",
      reference: "jrn_001",
      at,
      currency: "EGP",
    });

    expect(() =>
      ledger.toJournalLines("jrn_002", "EGP", [
        { account: "cash", signedMinor: 500 },
        { account: "revenue", signedMinor: -400 },
      ]),
    ).toThrow(UnbalancedPostingError);

    expect(
      ledger.balanced("INVALID", [
        { currency: "INVALID", signedMinor: 100 },
        { currency: "INVALID", signedMinor: -100 },
      ]),
    ).toBe(false);
  });
});
