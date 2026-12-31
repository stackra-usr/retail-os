/**
 * Stackra file contract:
 * Purpose: Loyalty permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may earn and redeem points. */
export class LoyaltyPermissions extends Permissions {
  /** Documents the LoyaltyPermissions earn declaration in this file. */
  static readonly earn = Permission.L2;

  /** Documents the LoyaltyPermissions redeem declaration in this file. */
  static readonly redeem = Permission.L2;
}
