/**
 * Stackra file contract:
 * Purpose: Resolve an active organization from verified memberships.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the OrganizationService declaration in this file. */
export class OrganizationService extends Service {
  /** Documents the OrganizationService active declaration in this file. */
  active(id: string, memberships: readonly { organization: string; active: boolean }[]): boolean {
    return id.length > 0 && memberships.some((m) => m.organization === id && m.active);
  }
}
