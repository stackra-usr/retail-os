/**
 * Stackra file contract:
 * Purpose: the stocktakes route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Stocktakes of the selected store. */
export class StocktakesRoute extends Route({ path: "/stocktakes" }) {}
