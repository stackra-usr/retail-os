/**
 * Stackra file contract:
 * Purpose: props of the screen scroll container.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14).
 */
import type { ReactNode } from "react";

/** Props of the screen scroll container. */
export interface ScreenProps {
  /** The page's content. */
  children: ReactNode;
}
