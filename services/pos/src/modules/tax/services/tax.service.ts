/**
 * Stackra file contract:
 * Purpose: Extract tax from a tax-inclusive line via @stackra/pricing taxByRates and @stackra/money.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";
import { Rounding } from "@stackra/contracts";
import { Money } from "@stackra/money";
import { taxByRates } from "@stackra/pricing";
import type { TaxQuote } from "@stackra/pricing/contracts";

const BPS_SCALE = 10_000;

/** Tax calculation backed by @stackra/pricing rate tables and @stackra/money. */
export class TaxService extends Service {
  /** Compute inclusive tax in minor units for a gross amount and basis-point rate. */
  included(gross: number, bps: number, currency = "EGP", country = "EG"): number {
    if (!Number.isSafeInteger(gross) || gross < 0 || !Number.isSafeInteger(bps) || bps < 0) {
      throw new RangeError("invalid_tax_input");
    }
    if (gross === 0 || bps === 0) return 0;
    return this.quoteIncluded(Money.ofMinor(gross, currency), bps, country).total.minor;
  }

  /** Produce a full @stackra/pricing TaxQuote for a tax-inclusive Money amount. */
  quoteIncluded(gross: Money, bps: number, country = "EG", at: Date = new Date()): TaxQuote {
    if (gross.minor < 0 || !Number.isSafeInteger(bps) || bps < 0) {
      throw new RangeError("invalid_tax_input");
    }
    const jurisdiction = country.toLowerCase();
    const upperCountry = country.toUpperCase() as Uppercase<string>;
    const rate = (bps / BPS_SCALE).toFixed(4);
    return taxByRates(
      {
        currency: gross.currency,
        at,
        destination: { country: upperCountry },
        pricesIncludeTax: true,
        lines: [{ id: "line-1", amount: gross, taxClass: "standard" }],
      },
      {
        source: `pos-rate@${jurisdiction}`,
        rounding: Rounding.HalfUp,
        rates: [{ jurisdiction, taxClass: "standard", rate }],
      },
    );
  }
}
