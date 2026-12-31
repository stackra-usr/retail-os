/**
 * Stackra file contract:
 * Purpose: Ledger permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may post a journal. */
export class LedgerPermissions extends Permissions {
  /** Documents the LedgerPermissions post declaration in this file. */
  static readonly post = Permission.L2;
}
