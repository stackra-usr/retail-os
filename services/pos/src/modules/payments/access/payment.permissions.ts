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
  static readonly record = Permission.L2;

  static readonly resolve = Permission.L2;
}
