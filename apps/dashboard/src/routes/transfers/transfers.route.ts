/**
 * Stackra file contract:
 * Purpose: the transfers route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Transfers that touch the selected store. */
export class TransfersRoute extends Route({ path: "/transfers" }) {}
