/**
 * Stackra file contract:
 * Purpose: Result of revoking a grant.
 * Boundary: id and active flag.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Revoked grant. */
export class RevokeGrantOutput extends Schema {
  grantId!: string;

  active!: boolean;
}
