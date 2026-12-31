/**
 * Stackra file contract:
 * Purpose: Live installation check result.
 * Boundary: allowed flag and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the CheckInstallationOutput declaration in this file. */
export class CheckInstallationOutput extends Schema {
  /** Documents the CheckInstallationOutput state declaration in this file. */
  state!: string;

  /** Documents the CheckInstallationOutput allowed declaration in this file. */
  allowed = false;
}
