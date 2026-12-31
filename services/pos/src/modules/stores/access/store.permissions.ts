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
  /** Documents the StorePermissions read declaration in this file. */
  static readonly read = Permission.L0;

  /** Documents the StorePermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the StorePermissions selected declaration in this file. */
  static readonly selected = Permission.L0;

  /** Documents the StorePermissions create declaration in this file. */
  static readonly create = Permission.L2;

  /** Documents the StorePermissions select declaration in this file. */
  static readonly select = Permission.L2;
}
