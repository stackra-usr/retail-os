/**
 * Stackra file contract:
 * Purpose: root stack routes of the staff app.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */
import type { NavigatorScreenParams } from "@react-navigation/native";

import type { TabParamList } from "./tab-param-list";

/** The root stack: the tab shell and the item detail screen. */
export type RootStackParamList = {
  /** The tab shell, whose params are the tab routes'. */
  Tabs: NavigatorScreenParams<TabParamList>;
  /** Dynamic route: deep link `staff://items/<id>`. */
  Item: { id: string };
};
