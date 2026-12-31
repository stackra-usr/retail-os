/**
 * Stackra file contract:
 * Purpose: the customers route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Documents the CustomersRoute declaration in this file. */
export class CustomersRoute extends Route({ path: "/customers" }) {}
