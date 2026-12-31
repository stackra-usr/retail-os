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
  static readonly finalize = Permission.L2;
}
