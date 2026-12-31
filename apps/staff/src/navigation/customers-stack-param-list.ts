/**
 * Stackra file contract:
 * Purpose: routes of the Customers tab stack.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */

/** The routes of the Customers tab's stack and their params. */
export type CustomersStackParamList = {
  /** The Customers screen; takes no params. */
  Customers: undefined;
};
