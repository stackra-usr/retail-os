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
  /** Documents the DeliveryPermissions record declaration in this file. */
  static readonly record = Permission.L2;

  /** Documents the DeliveryPermissions retry declaration in this file. */
  static readonly retry = Permission.L2;
}
