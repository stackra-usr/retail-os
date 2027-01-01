/**
 * Stackra file contract:
 * Purpose: registers Organza Till server-driven UI (SDUI) blocks on @stackra/experience's Block kind base
 *          and builds localized EN/AR experience documents for <DocumentRenderer />.
 * Boundary: browser only; documents are pure JSON data naming block keys and props.
 * Runtime: browser
 * Governing contract: ADR 0110; ADR 0154; ADR 0270; ADR 0305 (rule 10)
 */
import { Block, BlockCategory, registerBlocks } from "@stackra/experience";
import { registerSchemas } from "@stackra/validation";
import { z } from "zod";

import { TillPromoBanner } from "#src/renderer/sdui/till-promo-banner";

class TillPromoBannerBlock extends Block({
  category: BlockCategory.Marketing,
  icon: "sparkles" as never,
}) {}

const promoBannerSchema = z.object({
  badge: z.string(),
  headline: z.string(),
  detail: z.string(),
  promoCode: z.string(),
  ctaLabel: z.string(),
});

let registered = false;

function ensureRegistered(): void {
  if (registered) return;
  registerSchemas([[TillPromoBannerBlock, promoBannerSchema]]);
  registerBlocks([
    {
      key: "till.promo_banner",
      block: TillPromoBannerBlock,
      component: TillPromoBanner as never,
    },
  ]);
  registered = true;
}

function buildDocument(locale: "en" | "ar") {
  if (locale === "ar") {
    return [
      {
        block: "till.promo_banner",
        props: {
          badge: "عرض موسمي مباشر",
          headline: "مجموعة خريف وشتاء 27 — خصم 15% على الكوتور",
          detail: "طبّق رمز SEASON15 مباشرة على السلة الحالية لعملاء البوتيك.",
          promoCode: "SEASON15",
          ctaLabel: "تطبيق SEASON15",
        },
      },
    ];
  }
  return [
    {
      block: "till.promo_banner",
      props: {
        badge: "LIVE CAMPAIGN",
        headline: "AW27 Couture — 15% Off Silk & Evening Pieces",
        detail: "Apply promo code SEASON15 directly to the active basket for boutique guests.",
        promoCode: "SEASON15",
        ctaLabel: "Apply SEASON15",
      },
    },
  ];
}

/** Organza Till SDUI block registration and document builder. */
export const tillSdui = {
  ensureRegistered,
  buildDocument,
} as const;
