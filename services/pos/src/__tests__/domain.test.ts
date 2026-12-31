/**
 * Stackra file contract:
 * Purpose: cross-module policy tests.
 * Boundary: deterministic service rules without persistence.
 * Runtime: node (vitest)
 * Governing contract: ADR 0022
 */
import { describe, expect, it } from "@stackra/testing";
import { StoreAccessService } from "#modules/access/services/store-access.service";
import { ApprovalService } from "#modules/audit/services/approval.service";
import { CatalogService } from "#modules/catalog/services/catalog.service";
import { CustomerService } from "#modules/customers/services/customer.service";
import { DeviceService } from "#modules/devices/services/device.service";
import { LedgerService } from "#modules/finance/services/ledger.service";
import { InventoryService } from "#modules/inventory/services/inventory.service";
import { LoyaltyService } from "#modules/loyalty/services/loyalty.service";
import { OrganizationService } from "#modules/organizations/services/organization.service";
import { PaymentService } from "#modules/payments/services/payment.service";
import { PricingService } from "#modules/pricing/services/pricing.service";
import { PromotionService } from "#modules/promotions/services/promotion.service";
import { PurchasingService } from "#modules/purchasing/services/purchasing.service";
import { ReceiptService } from "#modules/receipts/services/receipt.service";
import { ReconciliationService } from "#modules/reconciliation/services/reconciliation.service";
import { ReportingService } from "#modules/reporting/services/reporting.service";
import { ReturnService } from "#modules/returns/services/return.service";
import { SaleService } from "#modules/sales/services/sale.service";
import { ShiftService } from "#modules/shifts/services/shift.service";
import { InvitationService } from "#modules/staff/services/invitation.service";
import { StocktakeService } from "#modules/stocktakes/services/stocktake.service";
import { StoreService } from "#modules/stores/services/store.service";
import { SupplierService } from "#modules/suppliers/services/supplier.service";
import { SyncService } from "#modules/sync/services/sync.service";
import { TaxService } from "#modules/tax/services/tax.service";
import { TransferService } from "#modules/transfers/services/transfer.service";
describe("store operations", () => {
  it("checks organization, store, invitation and independent approval", () => {
    expect(new OrganizationService().active("a", [{ organization: "b", active: true }])).toBe(
      false,
    );
    expect(new StoreService().isOpen("a", { organization: "a", status: "suspended" })).toBe(false);
    const invite = { recipient: "staff@example.test", expiresAt: 12, status: "pending" } as const;
    expect(new InvitationService().canAccept(invite, invite.recipient, 11)).toBe(true);
    expect(new InvitationService().canAccept(invite, invite.recipient, 12)).toBe(false);
    expect(new ApprovalService().canApprove("a", "a", true, true)).toBe(false);
  });
  it("requires a current grant, IAM and enrolled till", () => {
    const actor = { user: "staff", organization: "a" };
    const grant = { ...actor, store: "s", active: true };
    const access = new StoreAccessService();
    expect(access.allows(actor, "s", grant, true)).toBe(true);
    expect(access.allows(actor, "s", grant, false)).toBe(false);
    expect(access.allows(actor, "other", grant, true)).toBe(false);
    expect(access.allows(actor, "s", { ...grant, active: false }, true)).toBe(false);
    expect(new DeviceService().canSwitch("s", { store: "s", state: "revoked" }, true, true)).toBe(
      false,
    );
    expect(
      new ShiftService().canTakePayment({ cashier: "a", device: "d", state: "open" }, "b", "d"),
    ).toBe(false);
  });
  it("preserves barcode zeroes and calculates inclusive tax after discount", () => {
    const catalog = new CatalogService();
    expect(catalog.resolve("01", [{ barcode: "1", sku: "a", active: true }])).toBeUndefined();
    expect(new PromotionService().active(10, 20, 20)).toBe(false);
    const gross = new PricingService().discounted(1250, 200);
    expect(new TaxService().included(gross, 500)).toBe(50);
  });
  it("detects overselling, stale counts and one-sided transfers", () => {
    const stock = new InventoryService();
    expect(stock.apply(1, -1, 1, 1)).toBe(0);
    expect(() => stock.apply(0, -1, 2, 2)).toThrow("invalid_stock");
    expect(() => stock.apply(1, -1, 2, 1)).toThrow("stale_stock");
    expect(new StocktakeService().decision(4, 7, 8)).toBe("recount");
    expect(new TransferService().canMove("a", "b", ["a"])).toBe(false);
  });
  it("separates sale replay, payment uncertainty and receipt reprints", () => {
    const sale = new SaleService();
    const prior = { fingerprint: "a", receiptId: "receipt" };
    expect(sale.onRetry("a", prior)).toBe("replay");
    expect(() => sale.onRetry("b", prior)).toThrow("sale_conflict");
    expect(new PaymentService().next("unknown")).toBe("reconcile");
    expect(new ReceiptService().number("NEW", 1, "OLD-000001")).toBe("OLD-000001");
    expect(new SyncService().classify(1, 3)).toBe("gap");
  });
  it("caps refunds and reviews drawer discrepancies", () => {
    expect(new ReturnService().withinLimit(1, 1, 501, 500)).toBe(false);
    expect(new ReconciliationService().close(1000, 900, 50, "counted")).toBe("review");
    expect(
      new ReportingService().net("AED", [
        { kind: "sale", currency: "AED", amount: 800 },
        { kind: "refund", currency: "AED", amount: 300 },
      ]),
    ).toBe(500);
    expect(
      new LedgerService().balanced("AED", [
        { currency: "AED", signedMinor: 500 },
        { currency: "AED", signedMinor: -500 },
      ]),
    ).toBe(true);
  });
  it("checks customer and supplier limits", () => {
    expect(new CustomerService().canContact("withdrawn", false)).toBe(false);
    expect(() => new LoyaltyService().redeem(10, 11)).toThrow("invalid_redemption");
    expect(new SupplierService().canOrder("a", { organization: "b", status: "approved" })).toBe(
      false,
    );
    expect(() => new PurchasingService().remaining(10, 9, 2)).toThrow("invalid_delivery");
  });
});
