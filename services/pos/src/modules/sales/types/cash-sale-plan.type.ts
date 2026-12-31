/**
 * Stackra file contract:
 * Purpose: Planned writes for one cash sale commit.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
export type CashSalePlan = {
  fingerprint: string;
  items: { sku: string; quantity: number; price: number; amount: number; tax: number }[];
  total: number;
  tax: number;
  tender: number;
  change: number;
  stock: { sku: string; next: number; version: number }[];
};
