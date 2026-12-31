/**
 * Stackra file contract:
 * Purpose: tab routes of the staff app.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */
import type { NavigatorScreenParams } from "@react-navigation/native";

import type { CustomersStackParamList } from "./customers-stack-param-list";
import type { HomeStackParamList } from "./home-stack-param-list";
import type { SalesStackParamList } from "./sales-stack-param-list";
import type { ScanStackParamList } from "./scan-stack-param-list";
import type { SettingsStackParamList } from "./settings-stack-param-list";
import type { StockStackParamList } from "./stock-stack-param-list";

/** The tab routes; each tab holds the stack of its own screens. */
export type TabParamList = {
  /** The Home tab, whose params are the Home stack's. */
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  /** The Stock tab, whose params are the Stock stack's. */
  StockTab: NavigatorScreenParams<StockStackParamList>;
  /** The Sales tab, whose params are the Sales stack's. */
  SalesTab: NavigatorScreenParams<SalesStackParamList>;
  /** The Scan tab, whose params are the Scan stack's. */
  ScanTab: NavigatorScreenParams<ScanStackParamList>;
  /** The Customers tab, whose params are the Customers stack's. */
  CustomersTab: NavigatorScreenParams<CustomersStackParamList>;
  /** The Settings tab, whose params are the Settings stack's. */
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};
