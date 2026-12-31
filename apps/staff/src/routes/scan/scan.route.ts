/**
 * Stackra file contract:
 * Purpose: the scan route of @retail-os/staff: its deep-link path. The page is `scan.tsx` beside it; gen pairs
 *          the two by folder (ADR 0294 decision 14).
 * Boundary: route declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decisions 14 and 16, rule R7).
 */
import { Route } from "@stackra/navigation";

import { SCAN_BARCODE_ICON } from "./scan-barcode-icon.constant";

/** The Scan tab's root. */
export class ScanRoute extends Route({
  path: "/scan",
  tab: { order: 4, icon: SCAN_BARCODE_ICON.icon },
  auth: false,
}) {}
