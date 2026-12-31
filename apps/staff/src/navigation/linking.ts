/**
 * Stackra file contract:
 * Purpose: the URL to screen map, built from the route classes' paths. Part of the hand-written navigation that gen
 *          replaces (STA-339).
 * Boundary: configuration only; it declares no screen.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */
import type { LinkingOptions } from "@react-navigation/native";
import * as Linking from "expo-linking";

import type { RootStackParamList } from "./root-stack-param-list";

/** URL ↔ screen map (code-based routing has no file paths to infer it from). */
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [Linking.createURL("/")],
  config: {
    screens: {
      Tabs: {
        screens: {
          HomeTab: { screens: { Home: "/", Item: "/items/:id" } },
          StockTab: { screens: { Stock: "/stock", Receive: "/stock/receive" } },
          SalesTab: { screens: { Sales: "/sales" } },
          ScanTab: { screens: { Scan: "/scan" } },
          CustomersTab: { screens: { Customers: "/customers" } },
          SettingsTab: { screens: { Settings: "/settings" } },
        },
      },
    },
  },
};
