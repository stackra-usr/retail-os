/**
 * Stackra file contract:
 * Purpose: Stock permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may read and receive stock. */
export class StockPermissions extends Permissions {
  /** Documents the StockPermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the StockPermissions receive declaration in this file. */
  static readonly receive = Permission.L2;
}
