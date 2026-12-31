/**
 * Stackra file contract:
 * Purpose: Trusted facts used to plan a cash sale.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */

/** Facts for one cash sale plan. */
export type CashCheckoutFacts = {
  /** Documents the CashCheckoutFacts storeId declaration in this file. */
  storeId: string;
  /** Documents the CashCheckoutFacts shiftId declaration in this file. */
  shiftId: string;
  /** Documents the CashCheckoutFacts deviceId declaration in this file. */
  deviceId: string;
  /** Documents the CashCheckoutFacts cashierUserId declaration in this file. */
  cashierUserId: string;
  /** Documents the CashCheckoutFacts requestKey declaration in this file. */
  requestKey: string;
  /** Documents the CashCheckoutFacts tenderMinor declaration in this file. */
  tenderMinor: number;
  /** Documents the CashCheckoutFacts lines declaration in this file. */
  lines: readonly { sku: string; quantity: number }[];
  /** Documents the CashCheckoutFacts shift declaration in this file. */
  shift: { cashier: string; device: string; state: "open" | "closing" | "review" | "closed" };
  /** Documents the CashCheckoutFacts products declaration in this file. */
  products: ReadonlyMap<string, { price: number; taxBps: number; active: boolean }>;
  /** Documents the CashCheckoutFacts stock declaration in this file. */
  stock: ReadonlyMap<string, { onHand: number; version: number }>;
  /** Documents the CashCheckoutFacts prior declaration in this file. */
  prior?: { fingerprint: string; receiptId: string } | undefined;
  /** Promotion discount in minor units. */
  discountMinor?: number;
  /** Promotion code included in the fingerprint. */
  promotionCode?: string;
  /** Customer id included in the fingerprint. */
  customerId?: string;
};
