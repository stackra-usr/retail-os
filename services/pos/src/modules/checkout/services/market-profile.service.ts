/**
 * Stackra file contract:
 * Purpose: Combine @stackra/settings (PosMarketSettings) with @stackra/market-packs (ResolvedPackSource) for POS market config.
 * Boundary: read-only service resolving currency, locale, VAT rate (from settings), fiscal driver, and local payment providers.
 * Runtime: isomorphic
 * Governing contract: ADR 0294, ADR 0454
 */
import { Service } from "@stackra/container";
import { PackStatus, type ResolvedPackSource } from "@stackra/market-packs";
import type { SettingsReader } from "@stackra/settings";
import { PosMarketSettings } from "#modules/checkout/settings/pos-market.settings";
import type { MarketProfile } from "#modules/checkout/types/market-profile.type";

/** Resolves effective POS market profile from @stackra/settings and @stackra/market-packs. */
export class MarketProfileService extends Service {
  constructor(
    private readonly settings: SettingsReader,
    private readonly packs: ResolvedPackSource,
  ) {
    super();
  }

  /** Resolve the active tenant's POS market profile. */
  async current(): Promise<MarketProfile> {
    const config = await this.settings.get(PosMarketSettings);
    let fiscalDriver: string | null = null;
    let paymentProviders: readonly string[] = [];
    const options = { statuses: [PackStatus.Live, PackStatus.Draft] };

    try {
      const fiscal = await this.packs.valueFor(config.market, "fiscal.invoice", options);
      if (
        fiscal &&
        typeof fiscal.value === "object" &&
        fiscal.value !== null &&
        "driver" in fiscal.value
      ) {
        fiscalDriver = String((fiscal.value as { driver: unknown }).driver);
      }
      const providers = await this.packs.valueFor(config.market, "payments.byo_providers", options);
      if (providers && Array.isArray(providers.value)) {
        paymentProviders = providers.value
          .filter(
            (item): item is { provider: string } =>
              typeof item === "object" && item !== null && "provider" in item,
          )
          .map((item) => String(item.provider));
      }
    } catch {
      // Fall back cleanly to PosMarketSettings when no pack is loaded for the market.
    }

    return {
      market: config.market,
      currency: config.currency,
      locale: config.locale,
      vatRateBps: config.vatRateBps,
      fiscalDriver,
      paymentProviders,
    };
  }
}
