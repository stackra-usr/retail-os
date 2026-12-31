/**
 * Stackra file contract:
 * Purpose: the catalog route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Catalog products for the selected store. */
export class CatalogRoute extends Route({ path: "/catalog" }) {}
