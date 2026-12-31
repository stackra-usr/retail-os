/**
 * Stackra file contract:
 * Purpose: the promotions route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Promotions that may apply at checkout. */
export class PromotionsRoute extends Route({ path: "/promotions" }) {}
