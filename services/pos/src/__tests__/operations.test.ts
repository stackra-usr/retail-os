/**
 * Stackra file contract:
 * Purpose: Prove remaining retail operations: receive, transfer, count, loyalty, journal and sync.
 * Boundary: trusted facts only. No live printer, provider or Postgres.
 * Runtime: node (vitest)
 * Governing contract: ADR 0294
 */
import { describe, expect, it } from "@stackra/testing";
import { LedgerService } from "#modules/finance/services/ledger.service";
import { InventoryService } from "#modules/inventory/services/inventory.service";
import { LoyaltyService } from "#modules/loyalty/services/loyalty.service";
import { PromotionService } from "#modules/promotions/services/promotion.service";
import { PurchasingService } from "#modules/purchasing/services/purchasing.service";
import { StocktakeService } from "#modules/stocktakes/services/stocktake.service";
import { SyncService } from "#modules/sync/services/sync.service";
import { TransferService } from "#modules/transfers/services/transfer.service";

describe("store operations beyond cash checkout", () => {
  it("receives stock and refuses a one-sided transfer", () => {
    const inventory = new InventoryService();
    expect(inventory.apply(2, 3, 1, 1)).toBe(5);
    expect(new TransferService().canMove("a", "b", ["a", "b"])).toBe(true);
    expect(new TransferService().canMove("a", "b", ["a"])).toBe(false);
  });

  it("posts a current count and asks for a recount after a sale", () => {
    const counts = new StocktakeService();
    expect(counts.decision(null, 1, 1)).toBe("skip");
    expect(counts.decision(4, 7, 7)).toBe("post");
    expect(counts.decision(4, 7, 8)).toBe("recount");
  });

  it("earns and redeems loyalty, applies a promotion window and balances a journal", () => {
    expect(new LoyaltyService().redeem(10, 4)).toBe(6);
    expect(new PromotionService().active(10, 20, 10)).toBe(true);
    expect(new PromotionService().active(10, 20, 20)).toBe(false);
    expect(
      new LedgerService().balanced("AED", [
        { currency: "AED", signedMinor: 250 },
        { currency: "AED", signedMinor: -250 },
      ]),
    ).toBe(true);
    expect(new PurchasingService().remaining(10, 4, 6)).toBe(0);
  });

  it("applies the next device sequence and classifies a replay", () => {
    const sync = new SyncService();
    expect(sync.classify(0, 1)).toBe("apply");
    expect(sync.classify(1, 1)).toBe("check_replay");
  });
});
