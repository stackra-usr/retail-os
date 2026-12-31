/**
 * Stackra file contract:
 * Purpose: Store permissions owned by the stores module.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may read and create stores. */
export class StorePermissions extends Permissions {
  static readonly read = Permission.L0;

  static readonly list = Permission.L0;

  static readonly selected = Permission.L0;

  static readonly create = Permission.L2;

  static readonly select = Permission.L2;
}
