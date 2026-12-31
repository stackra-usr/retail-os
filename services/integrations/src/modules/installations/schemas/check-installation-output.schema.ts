/**
 * Stackra file contract:
 * Purpose: Live installation check result.
 * Boundary: allowed flag and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Installation check. */
export class CheckInstallationOutput extends Schema {
  state!: string;

  allowed = false;
}
