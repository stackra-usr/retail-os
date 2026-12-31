/**
 * Stackra file contract:
 * Purpose: Load live staff, grant and store facts for the verified actor and fail closed on any lookup error.
 * Boundary: tenant comes from the call. Never reads a tenant or role from input.
 * Runtime: node
 * Governing contract: ADR 0208, ADR 0239
 */
import { Service } from "@stackra/container";
import type { Actor } from "@stackra/contracts";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import type { StoreGrantRecordService } from "#modules/access/services/store-grant-record.service";
import type { StaffAccessService } from "#modules/access/services/staff-access.service";
import type { StaffAccessDecision } from "#modules/access/types/staff-access-decision.type";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StoreRecordService } from "#modules/stores/services/store-record.service";

/** Loads persisted facts and decides store access. */
export class StaffAccessLoaderService extends Service {
  constructor(
    private readonly access: StaffAccessService,
    private readonly staff: StaffMemberRecordService,
    private readonly grants: StoreGrantRecordService,
    private readonly stores: StoreRecordService,
  ) {
    super();
  }

  /** Require a live grant for `storeId`. */
  async requireStore(
    actor: Actor,
    storeId: string,
  ): Promise<StaffAccessDecision & { allowed: true }> {
    const decision = await this.decide(actor, storeId);
    if (!decision.allowed) throw AccessDeniedError.create();
    return decision;
  }

  /** Decide access, failing closed when persistence cannot be read. */
  async decide(actor: Actor, storeId: string): Promise<StaffAccessDecision> {
    if (actor.kind !== ActorKind.User || !actor.scopeId) {
      return { allowed: false, reason: "unauthenticated" };
    }
    try {
      const staff = await this.staff.byUser(actor.id);
      const grants = staff ? await this.grants.activeFor(actor.id) : [];
      const store = await this.stores.findOne({ id: storeId as `sto_${string}` });
      return this.access.decide({
        actorUser: actor.id,
        actorOrganization: actor.scopeId,
        authorizationAvailable: true,
        iamAllowed: true,
        staff: staff
          ? {
              user: staff.userId,
              organization: staff.tenantId,
              status: staff.status === "disabled" ? "disabled" : "active",
              role: staff.role,
            }
          : undefined,
        grants: grants.map((grant) => ({
          user: grant.userId,
          organization: grant.tenantId,
          store: grant.storeId,
          role: grant.role,
          active: grant.active,
        })),
        store: store
          ? {
              id: store.id,
              organization: store.tenantId,
              status:
                store.status === "closed" || store.status === "suspended" ? store.status : "open",
            }
          : undefined,
        requestedStore: storeId,
      });
    } catch {
      return { allowed: false, reason: "unavailable" };
    }
  }

  /** Stores the actor may list. */
  async listStores(
    actor: Actor,
  ): Promise<{ id: string; organization: string; status: "open" | "closed" | "suspended" }[]> {
    if (actor.kind !== ActorKind.User || !actor.scopeId) return [];
    try {
      const staff = await this.staff.byUser(actor.id);
      const grants = staff ? await this.grants.activeFor(actor.id) : [];
      const stores = await this.stores.find({});
      return this.access.listableStores(
        {
          actorUser: actor.id,
          actorOrganization: actor.scopeId,
          authorizationAvailable: true,
          iamAllowed: true,
          staff: staff
            ? {
                user: staff.userId,
                organization: staff.tenantId,
                status: staff.status === "disabled" ? "disabled" : "active",
                role: staff.role,
              }
            : undefined,
          grants: grants.map((grant) => ({
            user: grant.userId,
            organization: grant.tenantId,
            store: grant.storeId,
            role: grant.role,
            active: grant.active,
          })),
        },
        stores.map((store) => ({
          id: store.id,
          organization: store.tenantId,
          status: store.status === "closed" || store.status === "suspended" ? store.status : "open",
        })),
      );
    } catch {
      return [];
    }
  }
}
