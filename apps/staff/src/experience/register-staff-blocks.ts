/**
 * Stackra file contract:
 * Purpose: Registers Organza Staff SDUI blocks + Zod schemas (@stackra/validation) and boots @stackra/container
 *          binding NativeRendererDriver (@stackra/experience/native) and I18nConfig (@stackra/i18n).
 * Boundary: wiring only; called once at app startup.
 * Runtime: react-native
 * Governing contract: ADR 0110; ADR 0112; ADR 0295.
 */
import { registerBlocks } from "@stackra/experience";
import { registerSchemas } from "@stackra/validation";
import { z } from "zod";

import { StaffAlertStrip } from "./blocks/staff-alert-strip";
import { StaffAlertStripBlock } from "./blocks/staff-alert-strip.block";
import { StaffHeroBanner } from "./blocks/staff-hero";
import { StaffHeroBannerBlock } from "./blocks/staff-hero.block";
import { StaffKpiBand } from "./blocks/staff-kpi-band";
import { StaffKpiBandBlock } from "./blocks/staff-kpi-band.block";
import { StaffQuickActions } from "./blocks/staff-quick-actions";
import { StaffQuickActionsBlock } from "./blocks/staff-quick-actions.block";
import { StaffTargetMeter } from "./blocks/staff-target-meter";
import { StaffTargetMeterBlock } from "./blocks/staff-target-meter.block";

let initialized = false;

/** Register all Organza Staff SDUI blocks and their @stackra/validation schemas once. */
export function ensureStaffBlocksRegistered(): void {
  if (initialized) return;
  initialized = true;

  registerSchemas([
    [
      StaffHeroBannerBlock,
      z.object({
        brandTitle: z.string(),
        tagline: z.string(),
        branchName: z.string(),
        staffName: z.string(),
        shiftLabel: z.string(),
        shiftTone: z.enum(["success", "warning", "default"]),
        ctaLabel: z.string(),
        ctaRoute: z.string(),
      }),
    ],
    [
      StaffKpiBandBlock,
      z.object({
        label: z.string(),
        netSalesLabel: z.string(),
        netSalesValue: z.string(),
        netSalesTrend: z.number(),
        targetLabel: z.string(),
        targetValue: z.string(),
        lowStockLabel: z.string(),
        lowStockCount: z.number(),
        transfersLabel: z.string(),
        transfersCount: z.number(),
      }),
    ],
    [
      StaffTargetMeterBlock,
      z.object({
        title: z.string(),
        actualEgp: z.number(),
        targetEgp: z.number(),
      }),
    ],
    [
      StaffAlertStripBlock,
      z.object({
        title: z.string(),
        description: z.string(),
        tone: z.enum(["warning", "danger", "accent", "success"]),
        actionLabel: z.string(),
        actionRoute: z.string(),
      }),
    ],
    [
      StaffQuickActionsBlock,
      z.object({
        scanLabel: z.string(),
        transferLabel: z.string(),
        countLabel: z.string(),
        clientLabel: z.string(),
      }),
    ],
  ]);

  registerBlocks([
    { key: "staff.hero_banner", block: StaffHeroBannerBlock, component: StaffHeroBanner },
    { key: "staff.kpi_band", block: StaffKpiBandBlock, component: StaffKpiBand },
    { key: "staff.target_meter", block: StaffTargetMeterBlock, component: StaffTargetMeter },
    { key: "staff.alert_strip", block: StaffAlertStripBlock, component: StaffAlertStrip },
    { key: "staff.quick_actions", block: StaffQuickActionsBlock, component: StaffQuickActions },
  ]);
}

/** Boot the @stackra/container instance binding the native SDUI Renderer port and I18nConfig. */
