/**
 * Stackra file contract:
 * Purpose: Customer permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may create and list customers. */
export class CustomerPermissions extends Permissions {
  /** Documents the CustomerPermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the CustomerPermissions create declaration in this file. */
  static readonly create = Permission.L2;
}
