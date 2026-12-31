/**
 * Stackra file contract:
 * Purpose: Installation list.
 * Boundary: installations of the running tenant.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";
import type { InstallationView } from "#modules/installations/schemas/installation-view.schema";

/** Documents the ListInstallationsOutput declaration in this file. */
export class ListInstallationsOutput extends Schema {
  /** Documents the ListInstallationsOutput installations declaration in this file. */
  installations!: InstallationView[];
}
