/**
 * Stackra file contract:
 * Purpose: Verify Egypt market defaults in PosMarketSettings, CheckoutOptions, and MarketProfileService.
 * Boundary: unit tests only. No database or network.
 * Runtime: node (vitest)
 * Governing contract: ADR 0294
 */
import { describe, expect, it } from "@stackra/testing";
import { MemoryResolvedPackSourceDriver, PackStatus } from "@stackra/market-packs";
import { CheckoutOptions } from "#modules/checkout/schemas/checkout-options.schema";
import { MarketProfileService } from "#modules/checkout/services/market-profile.service";
import { PosMarketSettings } from "#modules/checkout/settings/pos-market.settings";

describe("POS Egypt market pack + @stackra/settings", () => {
  it("defaults CheckoutOptions and PosMarketSettings to Egypt (EGP, 14% VAT, ar-EG)", () => {
    const checkout = new CheckoutOptions();
    expect(checkout.currency).toBe("EGP");
    expect(checkout.taxBps).toBe(1400);
    expect(checkout.jurisdiction).toBe("EG");
    expect(checkout.locale).toBe("ar-EG");

    const settings = new PosMarketSettings();
    expect(settings.market).toBe("eg");
    expect(settings.currency).toBe("EGP");
    expect(settings.vatRateBps).toBe(1400);
    expect(settings.locale).toBe("ar-EG");
  });

  it("merges PosMarketSettings VAT rate with @stackra/market-packs Egypt fiscal & payment entries", async () => {
    const packs = new MemoryResolvedPackSourceDriver().use([
      {
        market: "eg",
        version: "0.2.0",
        status: PackStatus.Draft,
        entries: [
          {
            key: "fiscal.invoice",
            value: { driver: "eta", options: { reportingCurrency: "EGP" } },
            from: "2020-11-15",
          },
          {
            key: "payments.byo_providers",
            value: [{ provider: "paymob" }, { provider: "fawry" }, { provider: "valu" }],
            from: "2026-11-01",
          },
        ],
        reviews: [],
        checklist: [],
      },
    ]);

    const fakeReader = {
      get: async () => new PosMarketSettings(),
    } as never;

    const service = new MarketProfileService(fakeReader, packs);
    const profile = await service.current();
    expect(profile).toEqual({
      market: "eg",
      currency: "EGP",
      locale: "ar-EG",
      vatRateBps: 1400,
      fiscalDriver: "eta",
      paymentProviders: ["paymob", "fawry", "valu"],
    });
  });
});
