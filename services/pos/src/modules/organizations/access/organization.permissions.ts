/**
 * Stackra file contract:
 * Purpose: Organization permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may bootstrap an organization. */
export class OrganizationPermissions extends Permissions {
  /** Documents the OrganizationPermissions bootstrap declaration in this file. */
  static readonly bootstrap = Permission.L3;
}
