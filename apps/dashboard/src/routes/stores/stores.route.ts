/**
 * Stackra file contract:
 * Purpose: the stores route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Stores the signed-in staff member may enter. */
export class StoresRoute extends Route({ path: "/stores" }) {}
