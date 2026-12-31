/**
 * Stackra file contract:
 * Purpose: Listing permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may list, submit and review listings. */
export class ListingPermissions extends Permissions {
  static readonly list = Permission.L0;

  static readonly submit = Permission.L2;

  static readonly review = Permission.L3;
}
