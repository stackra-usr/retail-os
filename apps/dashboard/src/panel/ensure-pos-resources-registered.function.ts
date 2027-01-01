/**
 * Stackra file contract:
 * Purpose: registers all 32 POS & Integration `ResourceTree` definitions with `@stackra/panel`'s `registerResources`.
 * Boundary: registration side-effect only.
 * Runtime: browser
 * Governing contract: ADR 0305; ADR 0307.
 */
import { ApiArea } from "@stackra/contracts";
import { Column, Count, registerResources, type ResourceTree } from "@stackra/panel";

import { POS_RESOURCES } from "#src/panel/pos-resources.constant";

let registered = false;

/** Register all POS & Integration resource trees once. */
export function ensurePosResourcesRegistered(): void {
  if (registered) return;
  registered = true;

  const trees: Record<string, ResourceTree> = {};
  for (const item of POS_RESOURCES) {
    trees[item.resourceKey] = {
      options: {
        area: ApiArea.Admin,
        operations: item.routes.operations as never,
      },
      table: {
        columns: item.columns.map((col) =>
          col.kind === "money"
            ? Column.money(col.key, { currency: "EGP", label: col.label })
            : Column.from(col.key, { label: col.label }),
        ),
        filters: [],
        count: Count.Exact,
      },
    };
  }

  registerResources(trees);
}
