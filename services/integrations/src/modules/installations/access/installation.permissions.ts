/**
 * Stackra file contract:
 * Purpose: Installation permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may install, check and revoke apps. */
export class InstallationPermissions extends Permissions {
  static readonly check = Permission.L0;

  static readonly install = Permission.L3;

  static readonly revoke = Permission.L3;
}
