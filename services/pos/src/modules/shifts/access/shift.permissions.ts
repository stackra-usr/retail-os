/**
 * Stackra file contract:
 * Purpose: Shift permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may open, close and approve shifts. */
export class ShiftPermissions extends Permissions {
  static readonly open = Permission.L2;

  static readonly close = Permission.L2;

  static readonly approve = Permission.L3;
}
