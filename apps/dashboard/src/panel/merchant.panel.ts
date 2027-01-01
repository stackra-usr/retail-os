/**
 * Stackra file contract:
 * Purpose: declares `MerchantPanel` extending `@stackra/panel`'s `Panel` kind base.
 * Boundary: panel declaration only.
 * Runtime: isomorphic
 * Governing contract: ADR 0164 (decision 3); ADR 0082; ADR 0305.
 */
import { ApiArea } from "@stackra/contracts";
import { Panel } from "@stackra/panel";

/** The Organza merchant back-office panel declared via `@stackra/panel`'s `Panel` kind base. */
export class MerchantPanel extends Panel({
  path: "/",
  area: ApiArea.Admin,
}) {}
