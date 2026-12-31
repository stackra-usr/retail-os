/**
 * Stackra file contract:
 * Purpose: Transfer permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may post a stock transfer. */
export class TransferPermissions extends Permissions {
  /** Documents the TransferPermissions create declaration in this file. */
  static readonly create = Permission.L2;
}
