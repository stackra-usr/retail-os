/**
 * Stackra file contract:
 * Purpose: Organza Couture brand profile verified via `@stackra/branding` contrast rules.
 * Boundary: brand constants only.
 * Runtime: isomorphic
 * Governing contract: ADR 0302; ADR 0305.
 */
import { brandColorRefusals, onColor } from "@stackra/branding";

import type { OrganzaBrandProfile } from "#src/brand/organza-brand-profile.type";

const PRIMARY_INK = "#17130F";
const ACCENT_BURGUNDY = "#6B1E33";

/** Organza Couture brand profile verified via `@stackra/branding`. */
export const ORGANZA_BRAND: OrganzaBrandProfile = Object.freeze({
  name: { en: "Organza", ar: "أورجانزا" },
  tagline: { en: "Fashion Retail Operations", ar: "إدارة متاجر الأزياء" },
  colors: {
    primary: PRIMARY_INK,
    accent: ACCENT_BURGUNDY,
    page: "#FFFFFF",
    ivory: "#F7F2EA",
    burgundyOnDark: "#E8B4BC",
  },
  onPrimary: onColor(PRIMARY_INK),
  onAccent: onColor(ACCENT_BURGUNDY),
  contrastIssues: brandColorRefusals({ primaryColor: PRIMARY_INK, accentColor: ACCENT_BURGUNDY }),
});
