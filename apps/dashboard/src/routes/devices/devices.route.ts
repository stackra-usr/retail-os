/**
 * Stackra file contract:
 * Purpose: the devices route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Tills enrolled at the selected store. */
export class DevicesRoute extends Route({ path: "/devices" }) {}
