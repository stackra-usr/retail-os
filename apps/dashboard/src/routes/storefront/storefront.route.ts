/**
 * Stackra file contract:
 * Purpose: Merchant storefront administration route.
 * Boundary: navigation only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Manage the current store's website. */
export class StorefrontRoute extends Route({
  path: "/storefront",
  auth: true,
}) {}
