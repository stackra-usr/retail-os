/**
 * Stackra file contract:
 * Purpose: `OrganzaBrandProfile` type for the Organza Couture merchant dashboard.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0305 (rules 10 to 13).
 */
import type { BrandColorContrastError } from "@stackra/branding";

export interface OrganzaBrandProfile {
  readonly name: { readonly en: string; readonly ar: string };
  readonly tagline: { readonly en: string; readonly ar: string };
  readonly colors: {
    readonly primary: string;
    readonly accent: string;
    readonly page: string;
    readonly ivory: string;
    readonly burgundyOnDark: string;
  };
  readonly onPrimary: string;
  readonly onAccent: string;
  readonly contrastIssues: readonly BrandColorContrastError[];
}
