/**
 * Stackra file contract:
 * Purpose: the stock route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Stock levels of the selected store. */
export class StockRoute extends Route({ path: "/stock" }) {}
