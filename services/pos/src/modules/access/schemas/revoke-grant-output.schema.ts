/**
 * Stackra file contract:
 * Purpose: Result of revoking a grant.
 * Boundary: id and active flag.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the RevokeGrantOutput declaration in this file. */
export class RevokeGrantOutput extends Schema {
  /** Documents the RevokeGrantOutput grantId declaration in this file. */
  grantId!: string;

  /** Documents the RevokeGrantOutput active declaration in this file. */
  active!: boolean;
}
