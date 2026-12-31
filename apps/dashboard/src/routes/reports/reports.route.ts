/**
 * Stackra file contract:
 * Purpose: the reports route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Net sales report. */
export class ReportsRoute extends Route({ path: "/reports" }) {}
