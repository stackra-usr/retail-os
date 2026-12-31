/**
 * Stackra file contract:
 * Purpose: Input for revoking a store grant.
 * Boundary: grant id only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Schema } from "@stackra/validation";

/** Revoke one grant. */
export class RevokeGrantInput extends Schema {
  /** Documents the RevokeGrantInput grantId declaration in this file. */
  grantId!: PublicId<"grn">;
}
