/**
 * Stackra file contract:
 * Purpose: the deliveries route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Webhook deliveries of committed sale events. */
export class DeliveriesRoute extends Route({ path: "/deliveries" }) {}
