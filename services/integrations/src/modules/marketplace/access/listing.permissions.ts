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
  /** Documents the ListingPermissions list declaration in this file. */
  static readonly list = Permission.L0;

  /** Documents the ListingPermissions submit declaration in this file. */
  static readonly submit = Permission.L2;

  /** Documents the ListingPermissions review declaration in this file. */
  static readonly review = Permission.L3;
}
