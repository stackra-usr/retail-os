/**
 * Stackra file contract:
 * Purpose: Reporting permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may read store reports. */
export class ReportPermissions extends Permissions {
  /** Documents the ReportPermissions net declaration in this file. */
  static readonly net = Permission.L0;
}
