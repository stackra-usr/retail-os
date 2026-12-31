/**
 * Stackra file contract:
 * Purpose: the sales route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Sales of the selected store. */
export class SalesRoute extends Route({ path: "/sales" }) {}
