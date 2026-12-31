/**
 * Stackra file contract:
 * Purpose: the staff route of the merchant dashboard.
 * Boundary: route declaration only.
 * Runtime: browser
 * Governing contract: ADR 0294
 */
import { Route } from "@stackra/navigation";

/** Staff invitations and store-grant revocation. */
export class StaffRoute extends Route({ path: "/staff" }) {}
