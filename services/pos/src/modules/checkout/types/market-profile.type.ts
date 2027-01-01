/**
 * Stackra file contract:
 * Purpose: MarketProfile type combining @stackra/settings and @stackra/market-packs for POS checkout.
 * Boundary: data type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */

/** Effective POS market configuration combining @stackra/settings and @stackra/market-packs. */
export interface MarketProfile {
  /** Market pack code (e.g. "eg"). */
  readonly market: string;
  /** ISO 4217 currency code (e.g. "EGP"). */
  readonly currency: string;
  /** Default BCP 47 locale (e.g. "ar-EG"). */
  readonly locale: string;
  /** Configured VAT rate in basis points (e.g. 1400 for 14% Egypt VAT). */
  readonly vatRateBps: number;
  /** Fiscal invoice driver named by the market pack (e.g. "eta"), if present. */
  readonly fiscalDriver: string | null;
  /** Local payment provider codes listed by the market pack (e.g. paymob, fawry, valu). */
  readonly paymentProviders: readonly string[];
}
