/**
 * Stackra file contract:
 * Purpose: Invitation permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may invite and accept staff. */
export class InvitationPermissions extends Permissions {
  static readonly create = Permission.L2;

  static readonly accept = Permission.L2;
}
