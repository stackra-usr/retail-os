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
  static readonly enroll = Permission.L2;

  static readonly enroll_pin = Permission.L2;

  static readonly switch = Permission.L2;

  static readonly lock = Permission.L2;

  static readonly revoke = Permission.L3;
}
