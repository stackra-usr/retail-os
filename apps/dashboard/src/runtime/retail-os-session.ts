/**
 * Stackra file contract:
 * Purpose: browser `ClientSession` for @retail-os/dashboard.
 * Boundary: presentation-layer session adapter only.
 * Runtime: browser
 * Governing contract: ADR 0260; ADR 0307 (rule 18).
 */
import { ClientSession } from "@stackra/clients/contracts";

import { readOperatorToken } from "#src/runtime/read-operator-token.function";

/** Merchant panel client session bound in the Stackra container. */
export class RetailOsSession extends ClientSession {
  override async headers(): Promise<Readonly<Record<string, string>>> {
    const token = readOperatorToken();
    return token ? { authorization: `Bearer ${token}` } : {};
  }

  override can(_permission: string): boolean {
    return true;
  }
}
