/**
 * Stackra file contract:
 * Purpose: selects the locale- and colour-scheme-matched Organza SVG lockup from `/brand/`.
 * Boundary: pure asset path helper.
 * Runtime: isomorphic
 * Governing contract: ADR 0305; Organza Couture identity rules.
 */

/** Return the Organza horizontal or symbol SVG path for `locale` and `isDark`. */
export function organzaLogoPath(locale: string, isDark: boolean, compact = false): string {
  const scheme = isDark ? "dark" : "light";
  if (compact) return `/brand/organza-symbol-${scheme}.svg`;
  const lang = locale.startsWith("ar") ? "ar" : "en";
  return `/brand/organza-horizontal-${lang}-${scheme}.svg`;
}
