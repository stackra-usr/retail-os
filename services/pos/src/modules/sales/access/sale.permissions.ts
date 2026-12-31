/**
 * Stackra file contract:
 * Purpose: Sale permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may finalize a cash sale. */
export class SalePermissions extends Permissions {
  /** Documents the SalePermissions finalize declaration in this file. */
  static readonly finalize = Permission.L2;

  /** Documents the SalePermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the SalePermissions outbox declaration in this file. */
  static readonly outbox = Permission.L0;
}
