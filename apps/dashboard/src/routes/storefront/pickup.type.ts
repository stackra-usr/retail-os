/**
 * Stackra file contract:
 * Purpose: Describe the storefront Pickup API response.
 * Boundary: Merchant dashboard response type only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
export interface Pickup {
  id: string;
  currency: string;
  total_minor: number;
  status: "received" | "ready" | "declined" | "collected";
  created_at: number;
  lines: { sku: string; name: string; quantity: number; price_minor: number }[];
}
