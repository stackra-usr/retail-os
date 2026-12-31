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
  /** Documents the ShiftPermissions open declaration in this file. */
  static readonly open = Permission.L2;

  /** Documents the ShiftPermissions close declaration in this file. */
  static readonly close = Permission.L2;

  /** Documents the ShiftPermissions approve declaration in this file. */
  static readonly approve = Permission.L3;

  /** Documents the ShiftPermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the ShiftPermissions cash declaration in this file. */
  static readonly cash = Permission.L2;
}
