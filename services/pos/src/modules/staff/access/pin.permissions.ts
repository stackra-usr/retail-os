/**
 * Stackra file contract:
 * Purpose: Staff PIN permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may enroll a till PIN. */
export class PinPermissions extends Permissions {
  /** Documents the PinPermissions enroll declaration in this file. */
  static readonly enroll = Permission.L2;
}
