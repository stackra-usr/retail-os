/**
 * Stackra file contract:
 * Purpose: Catalog permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may create and scan products. */
export class ProductPermissions extends Permissions {
  /** Documents the ProductPermissions scan declaration in this file. */
  static readonly scan = Permission.L0;

  /** Documents the ProductPermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the ProductPermissions create declaration in this file. */
  static readonly create = Permission.L2;

  /** Documents the ProductPermissions seed declaration in this file. */
  static readonly seed = Permission.L2;
}
