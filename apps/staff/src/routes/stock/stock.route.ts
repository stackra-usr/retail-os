/**
 * Stackra file contract:
 * Purpose: the stock route of @retail-os/staff: its deep-link path. The page is `stock.tsx` beside it; gen pairs
 *          the two by folder (ADR 0294 decision 14).
 * Boundary: route declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decisions 14 and 16, rule R7).
 */
import { Route } from "@stackra/navigation";

import { BOXES_ICON } from "./boxes-icon.constant";

/** The Stock tab's root. */
export class StockRoute extends Route({
  path: "/stock",
  tab: { order: 2, icon: BOXES_ICON.icon },
  auth: false,
}) {}
