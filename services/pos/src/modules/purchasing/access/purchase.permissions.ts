/**
 * Stackra file contract:
 * Purpose: Purchasing permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may create, receive and list purchase orders. */
export class PurchasePermissions extends Permissions {
  /** Documents the PurchasePermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the PurchasePermissions create declaration in this file. */
  static readonly create = Permission.L2;

  /** Documents the PurchasePermissions receive declaration in this file. */
  static readonly receive = Permission.L2;
}
