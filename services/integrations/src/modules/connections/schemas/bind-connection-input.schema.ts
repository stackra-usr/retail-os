/**
 * Stackra file contract:
 * Purpose: Input for binding a credential reference to an installation.
 * Boundary: installation and reference only. No token value.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema, Str } from "@stackra/validation";

/** Bind one connection. */
export class BindConnectionInput extends Schema {
  /** Documents the BindConnectionInput credentialRef declaration in this file. */
  @Str({ max: 120 })
  credentialRef!: string;

  /** Documents the BindConnectionInput installationId declaration in this file. */
  installationId!: PublicId<"ins">;
}
