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
  /** Documents the ReceiptPermissions reprint declaration in this file. */
  static readonly reprint = Permission.L2;
}
