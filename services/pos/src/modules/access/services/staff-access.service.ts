/**
 * Stackra file contract:
 * Purpose: Resolve actor, tenant membership, staff status and store grant from verified facts.
 * Boundary: fail closed. Never trusts a client-supplied tenant, role or cookie snapshot.
 * Runtime: isomorphic
 * Governing contract: ADR 0208, ADR 0239
 */
import { Service } from "@stackra/container";
import type { StaffAccessDecision } from "#modules/access/types/staff-access-decision.type";
import type { StaffAccessFacts } from "#modules/access/types/staff-access-facts.type";

/** Live staff authorization for one store operation. */
export class StaffAccessService extends Service {
  /** Decide whether the verified actor may act in the requested store. */
  decide(facts: StaffAccessFacts): StaffAccessDecision {
    if (facts.authorizationAvailable !== true) return { allowed: false, reason: "unavailable" };
    if (!facts.actorUser || !facts.actorOrganization)
      return { allowed: false, reason: "unauthenticated" };
    if (facts.iamAllowed !== true) return { allowed: false, reason: "iam" };
    if (!facts.staff) return { allowed: false, reason: "no_membership" };
    if (
      facts.staff.user !== facts.actorUser ||
      facts.staff.organization !== facts.actorOrganization
    ) {
      return { allowed: false, reason: "wrong_tenant" };
    }
    if (facts.staff.status !== "active") return { allowed: false, reason: "disabled" };
    const storeId = facts.requestedStore ?? facts.store?.id ?? "";
    if (!storeId) return { allowed: false, reason: "store_required" };
    if (!facts.store || facts.store.id !== storeId)
      return { allowed: false, reason: "wrong_store" };
    if (facts.store.organization !== facts.actorOrganization) {
      return { allowed: false, reason: "wrong_tenant" };
    }
    if (facts.store.status !== "open") return { allowed: false, reason: "store_closed" };
    const grant = facts.grants.find(
      (item) =>
        item.active === true &&
        item.user === facts.actorUser &&
        item.organization === facts.actorOrganization &&
        (item.store === storeId || (item.store === "" && item.role === "owner")),
    );
    if (!grant) return { allowed: false, reason: "revoked" };
    return { allowed: true, role: grant.role, store: storeId };
  }

  /** Stores the actor may list. Empty when authorization cannot be established. */
  listableStores(
    facts: Omit<StaffAccessFacts, "store" | "requestedStore">,
    stores: readonly {
      id: string;
      organization: string;
      status: "open" | "closed" | "suspended";
    }[],
  ): { id: string; organization: string; status: "open" | "closed" | "suspended" }[] {
    if (facts.authorizationAvailable !== true || facts.iamAllowed !== true) return [];
    if (!facts.staff || facts.staff.status !== "active") return [];
    if (
      facts.staff.user !== facts.actorUser ||
      facts.staff.organization !== facts.actorOrganization
    ) {
      return [];
    }
    return stores.filter((store) => {
      const decision = this.decide({ ...facts, store, requestedStore: store.id });
      return decision.allowed;
    });
  }
}
