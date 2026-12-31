/**
 * Stackra file contract:
 * Purpose: Input for checking a live installation before a call or retry.
 * Boundary: installation and requested scope.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema, Str } from "@stackra/validation";

/** Check one installation. */
export class CheckInstallationInput extends Schema {
  @Str({ max: 64 })
  scope!: string;

  installationId!: PublicId<"ins">;
}
