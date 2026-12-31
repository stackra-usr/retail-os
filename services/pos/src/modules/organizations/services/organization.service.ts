/**
 * Stackra file contract:
 * Purpose: Resolve an active organization from verified memberships.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

export class OrganizationService extends Service {
  active(id: string, memberships: readonly { organization: string; active: boolean }[]): boolean {
    return id.length > 0 && memberships.some((m) => m.organization === id && m.active);
  }
}
