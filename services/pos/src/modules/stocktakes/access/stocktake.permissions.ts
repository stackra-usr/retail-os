/**
 * Stackra file contract:
 * Purpose: Stocktake permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may start, count and post a stocktake. */
export class StocktakePermissions extends Permissions {
  /** Documents the StocktakePermissions start declaration in this file. */
  static readonly start = Permission.L2;

  /** Documents the StocktakePermissions count declaration in this file. */
  static readonly count = Permission.L2;

  /** Documents the StocktakePermissions post declaration in this file. */
  static readonly post = Permission.L2;
}
