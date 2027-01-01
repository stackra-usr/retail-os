/**
 * Stackra file contract:
 * Purpose: registers live `@stackra/panel` `Widget`s via `widget()` and `registerWidgets()` so the Overview page's
 *          `<Dashboard>` renders KPI Band tiles.
 * Boundary: widget declarations and registration only.
 * Runtime: browser
 * Governing contract: ADR 0307 (rules 14 to 20); ADR 0322.
 */
import { queryRef } from "@stackra/clients";
import { HttpMethod } from "@stackra/contracts";
import { Icons } from "#src/runtime/icons.constant";
import { Place, registerWidgets, widget, WidgetDisplay, WidgetSize } from "@stackra/panel";
import { z } from "zod";

const StoreCountQuery = queryRef("pos.widgets.stores@1", {
  http: { method: HttpMethod.Get, path: "/app/stores" },
  input: z.record(z.string(), z.unknown()),
  output: z.record(z.string(), z.unknown()).transform((data) => {
    const stores = Array.isArray(data["stores"]) ? data["stores"] : [];
    return { current: stores.length, previous: stores.length };
  }),
});

const OpenShiftsQuery = queryRef("pos.widgets.open_shifts@1", {
  http: { method: HttpMethod.Get, path: "/app/shifts" },
  input: z.record(z.string(), z.unknown()),
  output: z.record(z.string(), z.unknown()).transform((data) => {
    const shifts = Array.isArray(data["shifts"]) ? data["shifts"] : [];
    const open = shifts.filter(
      (s) => typeof s === "object" && s !== null && (s as Record<string, unknown>)["state"] === "open",
    ).length;
    return { current: open, previous: open };
  }),
});

const RecentSalesQuery = queryRef("pos.widgets.recent_sales@1", {
  http: { method: HttpMethod.Get, path: "/app/sales" },
  input: z.record(z.string(), z.unknown()),
  output: z.record(z.string(), z.unknown()).transform((data) => {
    const sales = Array.isArray(data["sales"]) ? data["sales"] : [];
    return { current: sales.length, previous: sales.length };
  }),
});

const LowStockQuery = queryRef("pos.widgets.low_stock@1", {
  http: { method: HttpMethod.Get, path: "/app/stocks" },
  input: z.record(z.string(), z.unknown()),
  output: z.record(z.string(), z.unknown()).transform((data) => {
    const levels = Array.isArray(data["levels"]) ? data["levels"] : [];
    const low = levels.filter(
      (l) => typeof l === "object" && l !== null && Number((l as Record<string, unknown>)["onHand"] ?? 99) <= 5,
    ).length;
    return { current: low, previous: low };
  }),
});

class StoresKpiWidget {
  readonly metric = "stores";
}

class OpenShiftsKpiWidget {
  readonly metric = "shifts";
}

class RecentSalesKpiWidget {
  readonly metric = "sales";
}

class LowStockKpiWidget {
  readonly metric = "lowStock";
}

let widgetsRegistered = false;

/** Register the Organza merchant overview widgets with `@stackra/panel`. */
export function ensurePosWidgetsRegistered(): void {
  if (widgetsRegistered) return;
  widgetsRegistered = true;

  registerWidgets([
    widget(StoresKpiWidget, {
      key: "widgets.stores",
      query: StoreCountQuery,
      display: WidgetDisplay.kpi("current", { icon: Icons.Store }),
      size: WidgetSize.Small,
      slot: { key: "dashboard.header", place: Place.Band },
    }),
    widget(OpenShiftsKpiWidget, {
      key: "widgets.shifts",
      query: OpenShiftsQuery,
      display: WidgetDisplay.kpi("current", { icon: Icons.Clock }),
      size: WidgetSize.Small,
      slot: { key: "dashboard.header", place: Place.Band },
    }),
    widget(RecentSalesKpiWidget, {
      key: "widgets.sales",
      query: RecentSalesQuery,
      display: WidgetDisplay.kpi("current", { icon: Icons.ShoppingBag }),
      size: WidgetSize.Small,
      slot: { key: "dashboard.header", place: Place.Band },
    }),
    widget(LowStockKpiWidget, {
      key: "widgets.low_stock",
      query: LowStockQuery,
      display: WidgetDisplay.kpi("current", { icon: Icons.Package }),
      size: WidgetSize.Small,
      slot: { key: "dashboard.header", place: Place.Band },
    }),
  ]);
}
