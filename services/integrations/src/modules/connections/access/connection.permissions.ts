/**
 * Stackra file contract:
 * Purpose: Connection permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may bind a credential reference. */
export class ConnectionPermissions extends Permissions {
  /** Documents the ConnectionPermissions bind declaration in this file. */
  static override readonly bind = Permission.L3;
}
