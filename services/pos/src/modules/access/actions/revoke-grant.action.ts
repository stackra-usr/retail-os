/**
 * Stackra file contract:
 * Purpose: Revoke a store grant so the next request is denied.
 * Boundary: owner-only. Live grant checks read `active`.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import type { RevokeGrantInput } from "#modules/access/schemas/revoke-grant-input.schema";
import { RevokeGrantOutput } from "#modules/access/schemas/revoke-grant-output.schema";
import type { StoreGrantRecordService } from "#modules/access/services/store-grant-record.service";

/** Revoke one grant. */
export class RevokeGrantAction extends Action({
  key: "grant.revoke",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(private readonly grants: StoreGrantRecordService) {
    super();
  }

  /** Documents the RevokeGrantAction handle declaration in this file. */
  async handle(input: RevokeGrantInput, ctx: ActionContext): Promise<RevokeGrantOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const ownerGrants = await this.grants.activeFor(ctx.actor.id);
    if (!ownerGrants.some((grant) => grant.role === "owner" && grant.active)) {
      throw AccessDeniedError.create();
    }
    const grant = await this.grants.lock({ id: input.grantId });
    await this.grants.update({ id: grant.id }, { active: false });
    return RevokeGrantOutput.create({ grantId: grant.id, active: false });
  }
}
