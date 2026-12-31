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
  /** Documents the InstallationPermissions check declaration in this file. */
  static readonly check = Permission.L0;

  /** Documents the InstallationPermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the InstallationPermissions install declaration in this file. */
  static readonly install = Permission.L3;

  /** Documents the InstallationPermissions revoke declaration in this file. */
  static readonly revoke = Permission.L3;
}
