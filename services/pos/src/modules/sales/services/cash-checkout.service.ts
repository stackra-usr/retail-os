/**
 * Stackra file contract:
 * Purpose: Plan an atomic cash sale from trusted catalog, stock, shift and tender facts.
 * Boundary: no persistence. The action commits the plan in one transaction.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";
import { quoteCash } from "#modules/checkout/functions/quote-cash.function";
import type { InventoryService } from "#modules/inventory/services/inventory.service";
import type { SaleService } from "#modules/sales/services/sale.service";
import { saleFingerprint } from "#modules/sales/functions/sale-fingerprint.function";
import type { CashCheckoutFacts } from "#modules/sales/types/cash-checkout-facts.type";
import type { CashSalePlan } from "#modules/sales/types/cash-sale-plan.type";
import type { ShiftService } from "#modules/shifts/services/shift.service";
import type { TaxService } from "#modules/tax/services/tax.service";

/** Plans a cash sale and classifies retries. */
export class CashCheckoutService extends Service {
  constructor(
    private readonly sales: SaleService,
    private readonly shifts: ShiftService,
    private readonly inventory: InventoryService,
    private readonly tax: TaxService,
  ) {
    super();
  }

  /** Replay, conflict or a new commit plan. */
  plan(
    facts: CashCheckoutFacts,
  ): { kind: "replay"; receiptId: string } | { kind: "commit"; plan: CashSalePlan } {
    const fingerprint = saleFingerprint({
      storeId: facts.storeId,
      shiftId: facts.shiftId,
      deviceId: facts.deviceId,
      lines: facts.lines,
      tenderMinor: facts.tenderMinor,
      promotionCode: facts.promotionCode ?? "",
      customerId: facts.customerId ?? "",
    });
    const retry = this.sales.onRetry(fingerprint, facts.prior);
    if (retry === "replay" && facts.prior)
      return { kind: "replay", receiptId: facts.prior.receiptId };
    if (!facts.requestKey) throw new Error("missing_fingerprint");
    if (!this.shifts.canTakePayment(facts.shift, facts.cashierUserId, facts.deviceId)) {
      throw new Error("shift_closed");
    }
    const quote = quoteCash(facts.lines, Number.MAX_SAFE_INTEGER, (sku) => {
      const product = facts.products.get(sku);
      const stock = facts.stock.get(sku);
      if (!product?.active || !stock) return undefined;
      return { price: product.price, stock: stock.onHand };
    });
    let tax = 0;
    const items = quote.items.map((item) => {
      const product = facts.products.get(item.sku);
      if (!product) throw new Error("unknown_sku");
      const lineTax = this.tax.included(item.amount, product.taxBps);
      tax += lineTax;
      return { ...item, tax: lineTax };
    });
    const discountMinor = facts.discountMinor ?? 0;
    if (!Number.isSafeInteger(discountMinor) || discountMinor < 0 || discountMinor > quote.total) {
      throw new Error("invalid_discount");
    }
    const total = quote.total - discountMinor;
    if (facts.tenderMinor < total) throw new Error("invalid_tender");
    if (quote.total > 0 && discountMinor > 0) {
      tax = Number((BigInt(tax) * BigInt(total)) / BigInt(quote.total));
    }
    const stock = [...quote.items]
      .toSorted((a, b) => a.sku.localeCompare(b.sku))
      .map((item) => {
        const row = facts.stock.get(item.sku);
        if (!row) throw new Error("unknown_sku");
        return {
          sku: item.sku,
          next: this.inventory.apply(row.onHand, -item.quantity, row.version, row.version),
          version: row.version + 1,
        };
      });
    return {
      kind: "commit",
      plan: {
        fingerprint,
        items,
        total,
        tax,
        tender: facts.tenderMinor,
        change: facts.tenderMinor - total,
        stock,
        discountMinor,
      },
    };
  }
}
