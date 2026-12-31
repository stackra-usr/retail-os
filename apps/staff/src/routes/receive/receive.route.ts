/**
 * Stackra file contract:
 * Purpose: the receive route of @retail-os/staff: its deep-link path. The page is `receive.tsx` beside it; gen
 *          pairs the two by folder (ADR 0294 decision 14).
 * Boundary: route declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294 (decisions 14 and 16, rule R7).
 */
import { Route } from "@stackra/navigation";

/** Receive stock, pushed on the Stock stack. */
export class ReceiveRoute extends Route({
  path: "/stock/receive",
  auth: false,
}) {}
