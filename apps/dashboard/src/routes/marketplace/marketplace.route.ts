/**
 * Stackra file contract:
 * Purpose: the marketplace route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Published marketplace listings and installations. */
export class MarketplaceRoute extends Route({ path: "/marketplace" }) {}
