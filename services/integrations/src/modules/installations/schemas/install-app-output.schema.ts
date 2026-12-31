/**
 * Stackra file contract:
 * Purpose: Result of installing an app.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the InstallAppOutput declaration in this file. */
export class InstallAppOutput extends Schema {
  /** Documents the InstallAppOutput installationId declaration in this file. */
  installationId!: string;

  /** Documents the InstallAppOutput state declaration in this file. */
  state!: string;
}
