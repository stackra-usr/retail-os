/**
 * Stackra file contract:
 * Purpose: the suppliers route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Suppliers of the current organization. */
export class SuppliersRoute extends Route({ path: "/suppliers" }) {}
