/**
 * Stackra file contract:
 * Purpose: Describe the storefront DomainList API response.
 * Boundary: Merchant dashboard response type only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
export interface DomainList {
  configured: boolean;
  cname: string | null;
  platform: string;
  domains: {
    hostname: string;
    txtName: string;
    txtValue: string;
    state: "active" | "pending" | "unverified" | "removing";
  }[];
}
