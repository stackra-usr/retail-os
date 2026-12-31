/**
 * Stackra file contract:
 * Purpose: Publisher permissions.
 * Boundary: verbs and risk only.
 * Runtime: isomorphic
 * Governing contract: ADR 0132
 */
import { Permission, Permissions } from "@stackra/iam";

/** Who may submit a publisher. */
export class PublisherPermissions extends Permissions {
  /** Documents the PublisherPermissions submit declaration in this file. */
  static readonly submit = Permission.L2;
}
