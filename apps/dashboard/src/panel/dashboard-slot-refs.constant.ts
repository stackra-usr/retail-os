/**
 * Stackra file contract:
 * Purpose: slot references laid out by `<Dashboard>` on the Overview page.
 * Boundary: constant only.
 * Runtime: isomorphic
 * Governing contract: ADR 0307 (rules 18 to 20); ADR 0305.
 */
import { Place, type SlotRef } from "@stackra/panel";

/** Slot references for `<Dashboard slots={...} />`. */
export const DASHBOARD_SLOT_REFS: readonly SlotRef[] = Object.freeze([
  { key: "dashboard.header", place: Place.Band },
  { key: "dashboard.main", place: Place.Grid },
]);
