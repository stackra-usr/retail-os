/**
 * Stackra file contract:
 * Purpose: Input for revoking an installation.
 * Boundary: installation id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Revoke one installation. */
export class RevokeInstallationInput extends Schema {
  /** Documents the RevokeInstallationInput installationId declaration in this file. */
  installationId!: PublicId<"ins">;
}
