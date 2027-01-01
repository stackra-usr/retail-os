/**
 * Stackra file contract:
 * Purpose: Tenant-configurable POS market settings via @stackra/settings (Egypt default: EGP, 14% VAT, ar-EG).
 * Boundary: runtime settings class; VAT rate is configured here because @stackra/market-packs eg.json v0.2.0 lacks a VAT rate key.
 * Runtime: isomorphic
 * Governing contract: ADR 0294, ADR 0454
 */
import { Setting, SettingScope, Settings } from "@stackra/settings";
import { TenancyScopes } from "@stackra/tenancy";
import { Int, Str } from "@stackra/validation";

/** Scoped POS market, currency, locale and VAT rate settings. */
export class PosMarketSettings extends Settings({
  scopes: [SettingScope.Platform, TenancyScopes.Tenant],
}) {
  /** Market pack code (lowercase ISO 3166-1 alpha-2, e.g. "eg"). */
  @Str({ max: 8 })
  @Setting()
  market = "eg";

  /** ISO 4217 currency code. */
  @Str({ max: 3 })
  @Setting()
  currency = "EGP";

  /** Default BCP 47 locale for bilingual receipts and UI. */
  @Str({ max: 16 })
  @Setting()
  locale = "ar-EG";

  /** Standard VAT rate in basis points (1400 = 14% Egypt VAT; configurable because eg.json has no VAT key). */
  @Int({
    min: 0,
    max: 10_000,
  })
  @Setting({ approval: true })
  vatRateBps = 1400;

  /** Receipt sequence prefix. */
  @Str({ max: 8 })
  @Setting()
  receiptPrefix = "RCP";
}
