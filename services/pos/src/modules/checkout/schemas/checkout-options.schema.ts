/**
 * Stackra file contract:
 * Purpose: Checkout settings: currency (EGP), VAT rate (14% / 1400 bps), locale (ar-EG), receipt prefix, variance threshold and jurisdiction (EG).
 * Boundary: business values live here as settings, never as sale-path literals. Egypt VAT rate lives here because @stackra/market-packs eg.json v0.2.0 does not declare a VAT rate entry.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** Store currency, locale and tax policy for POS checkout. */
export class CheckoutOptions extends Schema {
  /** ISO 4217 currency for the store (Egypt market default: EGP). */
  @Str({ max: 3 })
  currency = "EGP";

  /** Inclusive VAT rate in basis points (14% Egypt standard VAT = 1400 bps). */
  @Int({
    min: 0,
    max: 10_000,
  })
  taxBps = 1400;

  /** Default BCP 47 locale for receipts and till prompts (Arabic - Egypt). */
  @Str({ max: 16 })
  locale = "ar-EG";

  /** Receipt number prefix. */
  @Str({ max: 8 })
  receiptPrefix = "RCP";

  /** Absolute drawer variance that requires a second approver, in minor units. */
  @Int({ min: 0 })
  varianceThreshold = 50;

  /** Launch jurisdiction (Egypt: EG). */
  @Str({ max: 8 })
  jurisdiction = "EG";

  /** Minor units of sale total that earn one loyalty point. */
  @Int({ min: 1 })
  loyaltyMinorPerPoint = 100;
}
