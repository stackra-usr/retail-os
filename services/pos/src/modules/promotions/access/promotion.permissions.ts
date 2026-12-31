/**
 * Stackra file contract:
 * Purpose: Promotion permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may create and list promotions. */
export class PromotionPermissions extends Permissions {
  /** Documents the PromotionPermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the PromotionPermissions create declaration in this file. */
  static readonly create = Permission.L2;
}
