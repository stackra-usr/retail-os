/**
 * Stackra file contract:
 * Purpose: routes of the Settings tab stack.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */

/** The routes of the Settings tab's stack and their params. */
export type SettingsStackParamList = {
  /** The Settings screen; takes no params. */
  Settings: undefined;
};
