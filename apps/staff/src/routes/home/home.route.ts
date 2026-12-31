/**
 * Stackra file contract:
 * Purpose: the home route of @retail-os/staff: its deep-link path. The page is `home.tsx` beside it; gen pairs
 *          the two by folder and builds the navigators (ADR 0294 decision 14, ADR 0295 decision 12).
 * Boundary: route declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decisions 14 and 16, rule R7).
 */
import { Route } from "@stackra/navigation";

import { HOUSE_ICON } from "./house-icon.constant";

/** The Home tab's root, at the app's base URL. */
export class HomeRoute extends Route({
  path: "/",
  tab: { order: 1, icon: HOUSE_ICON.icon },
  auth: false,
}) {}
