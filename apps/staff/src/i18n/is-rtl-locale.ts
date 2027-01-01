/**
 * Stackra file contract:
 * Purpose: RTL check helper for Organza Staff locales.
 * Boundary: Pure locale predicate.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { Locale } from "@stackra/i18n";

/** Returns true when the given locale renders right-to-left. */
export function isRtlLocale(locale: Locale): boolean {
  return locale === Locale.Ar;
}
