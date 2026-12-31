/**
 * Stackra file contract:
 * Purpose: public surface of the screen component folder: the component and its Props only.
 * Boundary: re-exports only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decision 14).
 */
export { Screen } from "./screen";
export type { ScreenProps } from "./screen-props";
