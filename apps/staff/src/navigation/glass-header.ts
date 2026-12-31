/**
 * Stackra file contract:
 * Purpose: the shared native-stack header options: a transparent header on iOS.
 * Boundary: option objects only; it declares no navigator and no screen.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */
import type { NativeStackNavigationOptions } from "@react-navigation/native-stack";
import { Platform } from "react-native";

const ios = Platform.OS === "ios";

/** Native-stack header every stack shares: transparent on iOS, so iOS 26 draws the Liquid Glass scroll edge. */
export const glassHeader: NativeStackNavigationOptions = {
  headerTransparent: ios,
  headerShadowVisible: false,
  headerBackButtonDisplayMode: "minimal",
};
