/**
 * Stackra file contract:
 * Purpose: Create a store in the current tenant.
 * Boundary: owner-only through live staff access. No tenant id in input.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { CreateStoreInput } from "#modules/stores/schemas/create-store-input.schema";
import { CreateStoreOutput } from "#modules/stores/schemas/create-store-output.schema";
import type { StoreRecordService } from "#modules/stores/services/store-record.service";

/** Create one store. */
export class CreateStoreAction extends Action({
  key: "store.create",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly stores: StoreRecordService,
    private readonly staff: StaffMemberRecordService,
  ) {
    super();
  }

  /** Documents the CreateStoreAction handle declaration in this file. */
  async handle(input: CreateStoreInput, ctx: ActionContext): Promise<CreateStoreOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active" || member.role !== "owner") {
      throw AccessDeniedError.create();
    }
    const store = await this.stores.insert({ name: input.name, status: "open" });
    return CreateStoreOutput.create({ id: store.id, name: store.name, status: store.status });
  }
}
