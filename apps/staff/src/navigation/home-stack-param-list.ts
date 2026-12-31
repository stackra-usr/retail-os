/**
 * Stackra file contract:
 * Purpose: routes of the Home tab stack.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */

/** The routes of the Home tab's stack and their params. */
export type HomeStackParamList = {
  /** The Home screen; takes no params. */
  Home: undefined;
  /** Store detail, opened with the store id. Deep link `staff://items/<id>`. */
  Item: { id: string };
};
