/**
 * Stackra file contract:
 * Purpose: the settings route of @retail-os/staff: its deep-link path. The page is `settings.tsx` beside it; gen
 *          pairs the two by folder (ADR 0294 decision 14).
 * Boundary: route declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decisions 14 and 16, rule R7).
 */
import { Route } from "@stackra/navigation";

import { SETTINGS_ICON } from "./settings-icon.constant";

/** The Settings tab's root. */
export class SettingsRoute extends Route({
  path: "/settings",
  tab: { order: 2, icon: SETTINGS_ICON.icon },
  auth: false,
}) {}
