/**
 * Stackra file contract:
 * Purpose: Delivery permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may record and retry webhook deliveries. */
export class DeliveryPermissions extends Permissions {
  static readonly record = Permission.L2;

  static readonly retry = Permission.L2;
}
