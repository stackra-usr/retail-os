/**
 * Stackra file contract:
 * Purpose: Detect the local identity stand-in used until hosted ZITADEL is provisioned.
 * Boundary: reads public staging settings only. A `.invalid` issuer means the mock is active.
 * Runtime: node
 * Governing contract: ADR 0206, ADR 0173
 */
import { readFileSync } from "node:fs";

import { parseIdentitySettings } from "#modules/identity/functions/parse-identity-settings.function";

/**
 * True when staging identity still points at the placeholder issuer.
 *
 * Hosted ZITADEL is the only mocked boundary. Catalog, checkout, stock and
 * marketplace calls stay on the real persisted services. When the settings file
 * cannot be read, the stand-in stays on so a local checkout can still sign in
 * with the development token.
 */
export function identityMocked(): boolean {
  try {
    const settings = parseIdentitySettings(readFileSync("identity/staging.settings.yaml", "utf8"));
    return settings.issuer.includes(".invalid");
  } catch {
    return true;
  }
}
