/**
 * Stackra file contract:
 * Purpose: Payment permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may record and resolve payment attempts. */
export class PaymentPermissions extends Permissions {
  /** Documents the PaymentPermissions record declaration in this file. */
  static readonly record = Permission.L2;

  /** Documents the PaymentPermissions resolve declaration in this file. */
  static readonly resolve = Permission.L2;
}
