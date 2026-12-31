/**
 * Stackra file contract:
 * Purpose: the shifts route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Shifts of the selected store. */
export class ShiftsRoute extends Route({ path: "/shifts" }) {}
