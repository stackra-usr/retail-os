/**
 * Stackra file contract:
 * Purpose: Staff floor Panel declaration for Organza Couture.
 * Boundary: Panel metadata declaration only.
 * Runtime: react-native
 * Governing contract: ADR 0294; ADR 0302.
 */
import { ApiArea } from "@stackra/contracts";
import { Panel } from "@stackra/panel";

/**
 * StaffPanel declares the Organza Couture floor staff experience surface
 * mounted under the app API area at the root path.
 */
export class StaffPanel extends Panel({
  path: "/",
  area: ApiArea.App,
}) {}
