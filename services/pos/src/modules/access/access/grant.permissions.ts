/**
 * Stackra file contract:
 * Purpose: Grant permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may revoke grants. */
export class GrantPermissions extends Permissions {
  /** Documents the GrantPermissions revoke declaration in this file. */
  static readonly revoke = Permission.L3;
}
