/**
 * Stackra file contract:
 * Purpose: Trusted facts used to plan a cash sale.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */

/** Facts for one cash sale plan. */
export type CashCheckoutFacts = {
  storeId: string;
  shiftId: string;
  deviceId: string;
  cashierUserId: string;
  requestKey: string;
  tenderMinor: number;
  lines: readonly { sku: string; quantity: number }[];
  shift: { cashier: string; device: string; state: "open" | "closing" | "review" | "closed" };
  products: ReadonlyMap<string, { price: number; taxBps: number; active: boolean }>;
  stock: ReadonlyMap<string, { onHand: number; version: number }>;
  prior?: { fingerprint: string; receiptId: string } | undefined;
};
