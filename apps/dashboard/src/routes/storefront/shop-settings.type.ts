/**
 * Stackra file contract:
 * Purpose: Describe the storefront ShopSettings API response.
 * Boundary: Merchant dashboard response type only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
export interface ShopSettings {
  store: { id: string; name: string };
  currency: string;
  shop: null | { slug: string; name: string; published: boolean };
}
