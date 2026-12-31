/**
 * Stackra file contract:
 * Purpose: Prove cash checkout planning, replay, stock contests, print, refunds and payment uncertainty.
 * Boundary: trusted facts only. No live printer, provider or Postgres.
 * Runtime: node (vitest)
 * Governing contract: ADR 0294
 */
import { describe, expect, it } from "@stackra/testing";
import { ApprovalService } from "#modules/audit/services/approval.service";
import { CatalogService } from "#modules/catalog/services/catalog.service";
import { InventoryService } from "#modules/inventory/services/inventory.service";
import { PaymentService } from "#modules/payments/services/payment.service";
import { printAfterCommit } from "#modules/receipts/functions/print-after-commit.function";
import { ReceiptService } from "#modules/receipts/services/receipt.service";
import { ReconciliationService } from "#modules/reconciliation/services/reconciliation.service";
import { ReturnService } from "#modules/returns/services/return.service";
import { saleFingerprint } from "#modules/sales/functions/sale-fingerprint.function";
import { CashCheckoutService } from "#modules/sales/services/cash-checkout.service";
import { SaleService } from "#modules/sales/services/sale.service";
import { ShiftService } from "#modules/shifts/services/shift.service";
import { TaxService } from "#modules/tax/services/tax.service";

const checkout = new CashCheckoutService(
  new SaleService(),
  new ShiftService(),
  new InventoryService(),
  new TaxService(),
);

const tea = {
  storeId: "sto_1",
  shiftId: "shf_1",
  deviceId: "dev_1",
  cashierUserId: "usr_a",
  requestKey: "sale-1",
  tenderMinor: 1000,
  lines: [{ sku: "tea", quantity: 1 }],
  shift: { cashier: "usr_a", device: "dev_1", state: "open" as const },
  products: new Map([["tea", { price: 375, taxBps: 500, active: true }]]),
  stock: new Map([["tea", { onHand: 1, version: 0 }]]),
};

describe("first end-to-end cash transaction", () => {
  it("quotes catalog price and inclusive tax, then plans a stock decrement", () => {
    const planned = checkout.plan(tea);
    expect(planned.kind).toBe("commit");
    if (planned.kind !== "commit") return;
    expect(planned.plan.total).toBe(375);
    expect(planned.plan.tax).toBe(18);
    expect(planned.plan.change).toBe(625);
    expect(planned.plan.stock).toEqual([{ sku: "tea", next: 0, version: 1 }]);
  });

  it("replays an identical retry and rejects a changed payload", () => {
    const fingerprint = saleFingerprint({
      storeId: tea.storeId,
      shiftId: tea.shiftId,
      deviceId: tea.deviceId,
      lines: tea.lines,
      tenderMinor: tea.tenderMinor,
    });
    const replay = checkout.plan({
      ...tea,
      prior: { fingerprint, receiptId: "rcp_1" },
    });
    expect(replay).toEqual({ kind: "replay", receiptId: "rcp_1" });
    expect(() =>
      checkout.plan({
        ...tea,
        tenderMinor: 2000,
        prior: { fingerprint, receiptId: "rcp_1" },
      }),
    ).toThrow("sale_conflict");
  });

  it("refuses a closed shift, missing stock and a second till taking the last unit", () => {
    expect(() =>
      checkout.plan({
        ...tea,
        shift: { ...tea.shift, state: "closed" },
      }),
    ).toThrow("shift_closed");
    expect(() =>
      checkout.plan({
        ...tea,
        stock: new Map([["tea", { onHand: 0, version: 1 }]]),
      }),
    ).toThrow("insufficient_stock");
    const first = checkout.plan(tea);
    expect(first.kind).toBe("commit");
    expect(() =>
      checkout.plan({
        ...tea,
        requestKey: "sale-2",
        deviceId: "dev_2",
        shift: { cashier: "usr_a", device: "dev_2", state: "open" },
        stock: new Map([["tea", { onHand: 0, version: 1 }]]),
      }),
    ).toThrow("insufficient_stock");
  });

  it("keeps the issued receipt number and asks for reprint only after commit", () => {
    expect(printAfterCommit(false, true)).toEqual({ printed: false, reprint: false });
    expect(printAfterCommit(true, false)).toEqual({ printed: false, reprint: true });
    expect(printAfterCommit(true, true)).toEqual({ printed: true, reprint: false });
    expect(new ReceiptService().number("NEW", 9, "RCP-000001")).toBe("RCP-000001");
  });

  it("caps refunds independently of restocked units and holds unknown payments", () => {
    const returns = new ReturnService();
    expect(returns.withinLimit(1, 1, 200, 375)).toBe(true);
    expect(returns.withinLimit(1, 1, 376, 375)).toBe(false);
    expect(returns.withinLimit(2, 1, 100, 375)).toBe(false);
    expect(new PaymentService().next("unknown")).toBe("reconcile");
    expect(new PaymentService().next("pending")).toBe("reconcile");
    expect(new PaymentService().next("declined")).toBe("new_attempt_required");
  });

  it("requires a reason and a second approver when the drawer variance is large", () => {
    const reconciliation = new ReconciliationService();
    expect(reconciliation.close(1000, 900, 50, "")).toBe("reason_required");
    expect(reconciliation.close(1000, 900, 50, "counted")).toBe("review");
    expect(reconciliation.close(1000, 980, 50, "counted")).toBe("closed");
    expect(new ApprovalService().canApprove("usr_a", "usr_a", true, true)).toBe(false);
    expect(new ApprovalService().canApprove("usr_a", "usr_b", true, true)).toBe(true);
  });

  it("preserves barcode leading zeroes when scanning", () => {
    const catalog = new CatalogService();
    expect(
      catalog.resolve("01", [
        { sku: "tea", barcode: "1", active: true },
        { sku: "milk", barcode: "01", active: true },
      ]),
    ).toBe("milk");
  });
});
