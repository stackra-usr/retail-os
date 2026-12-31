/**
 * Stackra file contract:
 * Purpose: routes of the Sales tab stack.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */

/** The routes of the Sales tab's stack and their params. */
export type SalesStackParamList = {
  /** The Sales screen; takes no params. */
  Sales: undefined;
};
