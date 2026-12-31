/**
 * Stackra file contract:
 * Purpose: Supplier permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may create, approve and list suppliers. */
export class SupplierPermissions extends Permissions {
  /** Documents the SupplierPermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the SupplierPermissions create declaration in this file. */
  static readonly create = Permission.L2;

  /** Documents the SupplierPermissions approve declaration in this file. */
  static readonly approve = Permission.L3;
}
