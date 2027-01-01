/**
 * Stackra file contract:
 * Purpose: routes of the Stock tab stack.
 * Boundary: types only.
 * Runtime: react-native
 * Governing contract: ADR 0295 (decision 12); ADR 0294 (decision 14).
 */

/** The routes of the Stock tab's stack and their params. */
export type StockStackParamList = {
  /** The Stock hub screen with optional initial section (inventory, alerts, transfers, stocktake). */
  Stock: { readonly section?: string } | undefined;
  /** Receive units of one SKU at the selected store. */
  Receive: undefined;
  /** Garment SKU detail screen. */
  Item: { readonly id: string; readonly storeId?: string };
};
