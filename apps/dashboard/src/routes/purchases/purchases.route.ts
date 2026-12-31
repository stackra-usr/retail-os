/**
 * Stackra file contract:
 * Purpose: the purchases route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Purchase orders of the selected store. */
export class PurchasesRoute extends Route({ path: "/purchases" }) {}
