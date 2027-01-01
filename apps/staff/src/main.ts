/**
 * Stackra file contract:
 * Purpose: Entry point of @retail-os/staff (Organza Staff). Includes web-only polyfills for
 *          iOS/Android-only React Native APIs (AccessibilityInfo.is*, Appearance.setColorScheme)
 *          read by @stackra/ui/native on react-native-web.
 * Boundary: bootstrap only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 10).
 */
import "./styles/global.css";
import { registerRootComponent } from "expo";
import { AccessibilityInfo, Appearance, Platform } from "react-native";

import { App } from "./app";

if (Platform.OS === "web") {
  const ai = AccessibilityInfo as unknown as Record<string, unknown>;
  for (const method of [
    "isReduceTransparencyEnabled",
    "isDarkerSystemColorsEnabled",
    "isBoldTextEnabled",
    "isGrayscaleEnabled",
    "isInvertColorsEnabled",
    "isReduceMotionEnabled",
    "isScreenReaderEnabled",
    "prefersCrossFadeTransitions",
  ]) {
    if (typeof ai[method] !== "function") {
      ai[method] = () => Promise.resolve(false);
    }
  }
  const ap = Appearance as unknown as Record<string, unknown>;
  if (typeof ap.setColorScheme !== "function") {
    ap.setColorScheme = () => {};
  }
}

registerRootComponent(App);
