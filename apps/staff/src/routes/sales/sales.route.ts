/**
 * Stackra file contract:
 * Purpose: the sales route of @retail-os/staff: its deep-link path. The page is `sales.tsx` beside it; gen pairs
 *          the two by folder (ADR 0294 decision 14).
 * Boundary: route declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decisions 14 and 16, rule R7).
 */
import { Route } from "@stackra/navigation";

import { RECEIPT_ICON } from "./receipt-icon.constant";

/** The Sales tab's root. */
export class SalesRoute extends Route({
  path: "/sales",
  tab: { order: 3, icon: RECEIPT_ICON.icon },
  auth: false,
}) {}
