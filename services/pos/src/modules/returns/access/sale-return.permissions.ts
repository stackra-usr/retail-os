/**
 * Stackra file contract:
 * Purpose: Return permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may refund a sale. */
export class SaleReturnPermissions extends Permissions {
  /** Documents the SaleReturnPermissions refund declaration in this file. */
  static readonly refund = Permission.L2;
}
