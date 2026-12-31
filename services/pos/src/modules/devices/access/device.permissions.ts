/**
 * Stackra file contract:
 * Purpose: Device permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may enroll, switch, lock and revoke tills. */
export class DevicePermissions extends Permissions {
  /** Documents the DevicePermissions enroll declaration in this file. */
  static readonly enroll = Permission.L2;

  /** Documents the DevicePermissions enroll_pin declaration in this file. */
  static readonly enroll_pin = Permission.L2;

  /** Documents the DevicePermissions switch declaration in this file. */
  static readonly switch = Permission.L2;

  /** Documents the DevicePermissions lock declaration in this file. */
  static readonly lock = Permission.L2;

  /** Documents the DevicePermissions revoke declaration in this file. */
  static readonly revoke = Permission.L3;
}
