/**
 * Stackra file contract:
 * Purpose: Verify TaxService and PricingService wiring onto @stackra/pricing and @stackra/money.
 * Boundary: unit tests only. No database or network.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { describe, expect, it } from "vitest";
import { Money } from "@stackra/money";
import { PricingService } from "#modules/pricing/services/pricing.service";
import { TaxService } from "#modules/tax/services/tax.service";

describe("POS tax and pricing via @stackra/pricing + @stackra/money", () => {
  it("extracts Egypt 14% VAT from an EGP tax-inclusive amount", () => {
    const tax = new TaxService();
    expect(tax.included(11_400, 1400, "EGP", "EG")).toBe(1400);
    const quote = tax.quoteIncluded(Money.of("114.00", "EGP"), 1400, "EG");
    expect(quote.total.toDecimal()).toBe("14.00");
    expect(quote.total.currency).toBe("EGP");
    expect(quote.source).toBe("pos-rate@eg");
  });

  it("handles zero gross or zero tax rate and rejects invalid inputs", () => {
    const tax = new TaxService();
    expect(tax.included(0, 1400)).toBe(0);
    expect(tax.included(10_000, 0)).toBe(0);
    expect(() => tax.included(-1, 500)).toThrow(RangeError);
    expect(() => tax.included(1000, -10)).toThrow(RangeError);
  });

  it("applies discounts and allocates minor units without rounding loss", () => {
    const pricing = new PricingService();
    expect(pricing.discounted(1250, 200, "EGP")).toBe(1050);
    const net = pricing.applyDiscount(Money.of("12.50", "EGP"), Money.of("2.00", "EGP"));
    expect(net.toDecimal()).toBe("10.50");
    expect(() => pricing.discounted(1000, 1001)).toThrow(RangeError);
    const split = pricing.allocate(Money.of("10.00", "EGP"), [1, 1, 1]);
    expect(split.map((m) => m.minor)).toEqual([334, 333, 333]);
  });
});
