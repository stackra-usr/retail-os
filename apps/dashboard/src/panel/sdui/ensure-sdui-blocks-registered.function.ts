/**
 * Stackra file contract:
 * Purpose: registers Organza's L2 Server-Driven UI (SDUI) blocks with `@stackra/experience` (`Block`,
 *          `registerBlocks`) and `@stackra/validation` (`registerSchemas`).
 * Boundary: block schema and component registration only.
 * Runtime: browser
 * Governing contract: ADR 0110; ADR 0305; ADR 0322.
 */
import { Block, BlockCategory, registerBlocks } from "@stackra/experience";
import { Icons } from "#src/runtime/icons.constant";
import { registerSchemas } from "@stackra/validation";
import { z } from "zod";

import { OrganzaActionGridView } from "#src/panel/sdui/organza-action-grid.view";
import { OrganzaHeroBannerView } from "#src/panel/sdui/organza-hero-banner.view";
import { OrganzaNoticeBannerView } from "#src/panel/sdui/organza-notice-banner.view";
import { OrganzaPropertyPanelView } from "#src/panel/sdui/organza-property-panel.view";

class OrganzaHeroBannerBlock extends Block({
  category: BlockCategory.Content,
  icon: Icons.Sparkles,
}) {
  eyebrow!: string;

  title!: string;

  summary!: string;
}

class OrganzaPropertyPanelBlock extends Block({
  category: BlockCategory.Content,
  icon: Icons.ClipboardList,
}) {
  title!: string;

  items!: { label: string; value: string }[];
}

class OrganzaActionGridBlock extends Block({
  category: BlockCategory.Content,
  icon: Icons.Layers,
}) {
  title!: string;

  cards!: { title: string; description: string; icon: string; href: string; badge?: string }[];
}

class OrganzaNoticeBannerBlock extends Block({
  category: BlockCategory.Content,
  icon: Icons.Info,
}) {
  tone!: "accent" | "success" | "warning" | "danger";

  title!: string;

  description!: string;
}

let registered = false;

/** Register all Organza SDUI blocks once for `<DocumentRenderer>`. */
export function ensureSduiBlocksRegistered(): void {
  if (registered) return;
  registered = true;

  registerSchemas([
    [
      OrganzaHeroBannerBlock,
      z.object({
        eyebrow: z.string(),
        title: z.string(),
        summary: z.string(),
        statusLabel: z.string().optional(),
        statusTone: z.enum(["accent", "danger", "default", "success", "warning"]).optional(),
        actionLabel: z.string().optional(),
        actionHref: z.string().optional(),
      }),
    ],
    [
      OrganzaPropertyPanelBlock,
      z.object({
        title: z.string(),
        subtitle: z.string().optional(),
        items: z.array(z.object({ label: z.string(), value: z.string() })),
      }),
    ],
    [
      OrganzaActionGridBlock,
      z.object({
        title: z.string(),
        cards: z.array(
          z.object({
            title: z.string(),
            description: z.string(),
            icon: z.string(),
            href: z.string(),
            badge: z.string().optional(),
          }),
        ),
      }),
    ],
    [
      OrganzaNoticeBannerBlock,
      z.object({
        tone: z.enum(["accent", "success", "warning", "danger"]),
        title: z.string(),
        description: z.string(),
      }),
    ],
  ]);

  registerBlocks([
    {
      key: "organza.hero_banner",
      block: OrganzaHeroBannerBlock,
      component: OrganzaHeroBannerView,
    },
    {
      key: "organza.property_panel",
      block: OrganzaPropertyPanelBlock,
      component: OrganzaPropertyPanelView,
    },
    {
      key: "organza.action_grid",
      block: OrganzaActionGridBlock,
      component: OrganzaActionGridView,
    },
    {
      key: "organza.notice_banner",
      block: OrganzaNoticeBannerBlock,
      component: OrganzaNoticeBannerView,
    },
  ]);
}
