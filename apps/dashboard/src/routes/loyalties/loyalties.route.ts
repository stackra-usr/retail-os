/**
 * Stackra file contract:
 * Purpose: the loyalty route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Loyalty balances for merchant customers. */
export class LoyaltiesRoute extends Route({ path: "/loyalties" }) {}
