/**
 * Stackra file contract:
 * Purpose: React Navigation module augmentation for the staff root stack.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12)
 */
import type { RootStackParamList } from "./root-stack-param-list";

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

export {};
