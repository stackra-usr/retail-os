/**
 * Stackra file contract:
 * Purpose: Builds the L2 SDUI document rendered on the Floor Home screen via @stackra/experience DocumentRenderer.
 * Boundary: pure data builder; validated and rendered by NativeRendererDriver.
 * Runtime: isomorphic
 * Governing contract: ADR 0110; ADR 0112.
 */
import { staffStore } from "#src/functions/staff-store";
import type { StaffAppState } from "#src/types/staff-app-state.type";

interface SduiNode {
  readonly id: string;
  readonly block: string;
  readonly props: Record<string, unknown>;
}

/** Produce the L2 SDUI node list for the Floor screen. */
export function buildFloorHomeDocument(state: StaffAppState, t: (key: string) => string, isArabic: boolean): readonly SduiNode[] {
  const branch = staffStore.activeBranchOf(state);
  const lowItems = staffStore.lowStockForBranch(state);
  const todaySales = state.sales.reduce((sum, s) => sum + s.totalEgp, 0);
  const targetPct = state.dailyTargetEgp > 0 ? Math.round((todaySales / state.dailyTargetEgp) * 100) : 0;
  const openTransfers = state.transfers.filter((tr) => tr.status !== "received").length;

  const nodes: SduiNode[] = [
    {
      id: "floor-hero",
      block: "staff.hero_banner",
      props: {
        brandTitle: t("staff::brandFull"),
        tagline: t("staff::tagline"),
        branchName: isArabic ? branch.nameAr : branch.name,
        staffName: `${state.session.staffName} · ${state.session.role}`,
        shiftLabel: state.activeShift ? t("staff::floor.shiftOpen") : t("staff::floor.shiftClosed"),
        shiftTone: state.activeShift ? "success" : "warning",
        ctaLabel: t("staff::floor.quickScan"),
        ctaRoute: "ScanTab",
      },
    },
    {
      id: "floor-kpis",
      block: "staff.kpi_band",
      props: {
        label: t("staff::floor.title"),
        netSalesLabel: t("staff::floor.netSales"),
        netSalesValue: `EGP ${todaySales.toLocaleString()}`,
        netSalesTrend: 0.14,
        targetLabel: t("staff::floor.targetPct"),
        targetValue: `${targetPct}%`,
        lowStockLabel: t("staff::floor.lowStockKpi"),
        lowStockCount: lowItems.length,
        transfersLabel: t("staff::floor.openTransfersKpi"),
        transfersCount: openTransfers,
      },
    },
    {
      id: "floor-target",
      block: "staff.target_meter",
      props: {
        title: t("staff::floor.targetTitle"),
        actualEgp: todaySales,
        targetEgp: state.dailyTargetEgp,
      },
    },
    {
      id: "floor-quick-actions",
      block: "staff.quick_actions",
      props: {
        scanLabel: t("staff::floor.quickScan"),
        transferLabel: t("staff::floor.quickTransfer"),
        countLabel: t("staff::floor.quickCount"),
        clientLabel: t("staff::floor.quickClient"),
      },
    },
  ];

  if (lowItems.length > 0) {
    const names = lowItems
      .slice(0, 2)
      .map((i) => `${isArabic ? i.garment.nameAr : i.garment.name} (${i.variant.size}/${i.variant.color}: ${i.variant.onHand})`)
      .join(" · ");
    nodes.push({
      id: "floor-low-stock-alert",
      block: "staff.alert_strip",
      props: {
        title: `${lowItems.length} ${t("staff::floor.lowStockAlert")}`,
        description: names,
        tone: "warning",
        actionLabel: t("staff::floor.lowStockAction"),
        actionRoute: "StockTab:alerts",
      },
    });
  }

  return nodes;
}
