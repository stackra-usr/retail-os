/**
 * Stackra file contract:
 * Purpose: the item route of @retail-os/staff: its deep-link path with the `id` param. The page is `item.tsx`
 *          beside it; gen pairs the two by folder (ADR 0294 decision 14).
 * Boundary: route declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decisions 14 and 16, rule R7).
 */
import { Route } from "@stackra/navigation";

/** One store, pushed on the Home stack. */
export class ItemRoute extends Route({
  path: "/items/:id",
  auth: false,
}) {}
