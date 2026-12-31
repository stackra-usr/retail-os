/**
 * Stackra file contract:
 * Purpose: the customers route of @retail-os/staff: its deep-link path. The page is `customers.tsx` beside it; gen
 *          pairs the two by folder (ADR 0294 decision 14).
 * Boundary: route declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decisions 14 and 16, rule R7).
 */
import { Route } from "@stackra/navigation";

import { USERS_ICON } from "./users-icon.constant";

/** The Customers tab's root. */
export class CustomersRoute extends Route({
  path: "/customers",
  tab: { order: 5, icon: USERS_ICON.icon },
  auth: false,
}) {}
