/**
 * Stackra file contract:
 * Purpose: Verify loyalty module wiring onto @stackra/loyalty-kit (MemoryLoyaltyLedgerDriver + LoyaltyService).
 * Boundary: unit tests only. No database or network.
 * Runtime: node (vitest)
 * Governing contract: ADR 0294
 */
import { describe, expect, it } from "@stackra/testing";
import { MemoryLoyaltyLedgerDriver, memberId } from "@stackra/loyalty-kit";
import { DebitOutcome, EntryKind } from "@stackra/loyalty-kit/contracts";
import { LoyaltyService } from "#modules/loyalty/services/loyalty.service";

describe("POS loyalty via @stackra/loyalty-kit", () => {
  it("appends earns, enforces floor-0 debits, and deduplicates references on LoyaltyLedger", async () => {
    const ledger = new MemoryLoyaltyLedgerDriver();
    const m = memberId("cus_test01");
    const at = new Date("2027-01-01T00:00:00.000Z");

    expect(
      await ledger.append({ memberId: m, points: 120, kind: EntryKind.Earn, reference: "sale:1", at }),
    ).toBe(true);
    expect(
      await ledger.append({ memberId: m, points: 120, kind: EntryKind.Earn, reference: "sale:1", at }),
    ).toBe(false);
    expect(await ledger.balance(m)).toBe(120);

    expect(
      await ledger.debit({ memberId: m, points: -50, kind: EntryKind.Redeem, reference: "red:1", at }),
    ).toBe(DebitOutcome.Written);
    expect(await ledger.balance(m)).toBe(70);

    expect(
      await ledger.debit({ memberId: m, points: -80, kind: EntryKind.Redeem, reference: "red:2", at }),
    ).toBe(DebitOutcome.Uncovered);
    expect(await ledger.balance(m)).toBe(70);
  });

  it("computes stamp card progress and branded member ids via LoyaltyService", () => {
    const loyalty = new LoyaltyService();
    expect(loyalty.toMemberId("cus_01")).toBe("cus_01");
    expect(loyalty.stampCard(14, 10)).toEqual({ stamps: 4, perCard: 10, fullCards: 1 });
  });
});
