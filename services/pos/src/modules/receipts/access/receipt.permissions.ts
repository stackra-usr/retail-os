/**
 * Stackra file contract:
 * Purpose: Receipt permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may reprint an issued receipt. */
export class ReceiptPermissions extends Permissions {
  static readonly reprint = Permission.L2;
}
