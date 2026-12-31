/**
 * Stackra file contract:
 * Purpose: the receipts route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Issued receipts of the selected store. */
export class ReceiptsRoute extends Route({ path: "/receipts" }) {}
