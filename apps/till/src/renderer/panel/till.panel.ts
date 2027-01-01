/**
 * Stackra file contract:
 * Purpose: declares the TillPanel using @stackra/panel's Panel base class so the cashier register runs
 *          inside Stackra's PanelShell with breadcrumbs, confirmation dialogs and ActionButton.
 * Boundary: panel declaration only.
 * Runtime: browser
 * Governing contract: ADR 0164; ADR 0082; ADR 0305 (rule 10)
 */
import { ApiArea } from "@stackra/contracts";
import { Panel } from "@stackra/panel";

/** The Organza Till panel definition. */
export class TillPanel extends Panel({
  path: "/",
  area: ApiArea.App,
}) {}
