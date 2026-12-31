/**
 * Stackra file contract:
 * Purpose: Consent permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may grant store consent. */
export class ConsentPermissions extends Permissions {
  /** Documents the ConsentPermissions grant declaration in this file. */
  static readonly grant = Permission.L3;
}
