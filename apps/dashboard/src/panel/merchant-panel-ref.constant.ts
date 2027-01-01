/**
 * Stackra file contract:
 * Purpose: frozen `PanelRef` passed to `<PanelShell>` and `<Dashboard>`.
 * Boundary: constant only.
 * Runtime: isomorphic
 * Governing contract: ADR 0164; ADR 0305.
 */
import { ApiArea } from "@stackra/contracts";
import type { PanelRef } from "@stackra/panel";

/** Frozen `PanelRef` for the Organza merchant panel. */
export const MERCHANT_PANEL_REF: PanelRef = Object.freeze({
  key: "merchant",
  path: "/",
  area: ApiArea.Admin,
});
