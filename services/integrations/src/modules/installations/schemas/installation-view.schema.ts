/**
 * Stackra file contract:
 * Purpose: One installation as lists read it.
 * Boundary: app, store, scopes and state. No credential value.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** One installation row. */
export class InstallationView extends Schema {
  /** Documents the InstallationView installationId declaration in this file. */
  installationId!: string;

  /** Documents the InstallationView appKey declaration in this file. */
  appKey!: string;

  /** Documents the InstallationView storeId declaration in this file. */
  storeId!: string;

  /** Documents the InstallationView scopes declaration in this file. */
  scopes!: string;

  /** Documents the InstallationView state declaration in this file. */
  state!: string;
}
