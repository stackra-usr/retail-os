/**
 * Stackra file contract:
 * Purpose: Sync permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may apply a device sequence. */
export class SyncPermissions extends Permissions {
  /** Documents the SyncPermissions apply declaration in this file. */
  static override readonly apply = Permission.L2;
}
