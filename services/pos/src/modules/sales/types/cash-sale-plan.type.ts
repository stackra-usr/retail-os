/**
 * Stackra file contract:
 * Purpose: Planned writes for one cash sale commit.
 * Boundary: type only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
/** Documents the CashSalePlan declaration in this file. */
export type CashSalePlan = {
  /** Documents the CashSalePlan fingerprint declaration in this file. */
  fingerprint: string;
  /** Documents the CashSalePlan items declaration in this file. */
  items: { sku: string; quantity: number; price: number; amount: number; tax: number }[];
  /** Documents the CashSalePlan total declaration in this file. */
  total: number;
  /** Documents the CashSalePlan tax declaration in this file. */
  tax: number;
  /** Documents the CashSalePlan tender declaration in this file. */
  tender: number;
  /** Documents the CashSalePlan change declaration in this file. */
  change: number;
  /** Documents the CashSalePlan stock declaration in this file. */
  stock: { sku: string; next: number; version: number }[];
  /** Promotion discount applied to the quoted total. */
  discountMinor: number;
};
