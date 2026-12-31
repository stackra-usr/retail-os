/**
 * Stackra file contract:
 * Purpose: Result of installing an app.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Installed app. */
export class InstallAppOutput extends Schema {
  installationId!: string;

  state!: string;
}
