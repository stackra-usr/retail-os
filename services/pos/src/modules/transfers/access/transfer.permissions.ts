/**
 * Stackra file contract:
 * Purpose: Transfer permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may post and list stock transfers. */
export class TransferPermissions extends Permissions {
  /** Documents the TransferPermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the TransferPermissions create declaration in this file. */
  static readonly create = Permission.L2;
}
