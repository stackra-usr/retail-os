/**
 * Stackra file contract:
 * Purpose: routes of the Scan tab stack.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */

/** The routes of the Scan tab's stack and their params. */
export type ScanStackParamList = {
  /** The Scan screen; takes no params. */
  Scan: undefined;
};
