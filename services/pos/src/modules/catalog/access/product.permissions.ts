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
  static readonly scan = Permission.L0;

  static readonly create = Permission.L2;
}
