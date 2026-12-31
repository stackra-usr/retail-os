/**
 * Stackra file contract:
 * Purpose: tab-root header options with a large title.
 * Boundary: option objects only; it declares no navigator and no screen.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { Platform } from "react-native";

import { glassHeader } from "./glass-header";

const ios = Platform.OS === "ios";

/** Tab roots add a large title that collapses into the glass header on scroll. */
export const largeTitleHeader: NativeStackNavigationOptions = {
  ...glassHeader,
  headerLargeTitle: ios,
  headerLargeTitleShadowVisible: false,
};
