/**
 * Stackra file contract:
 * Purpose: Select an authorized store for the signed-in staff member.
 * Boundary: live grant check. Tenant comes from the call.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import type { StoreSelectionRecordService } from "#modules/access/services/store-selection-record.service";
import type { SelectStoreInput } from "#modules/stores/schemas/select-store-input.schema";
import { StoreView } from "#modules/stores/schemas/store-view.schema";
import type { StoreRecordService } from "#modules/stores/services/store-record.service";

/** Persist the selected store after a live grant check. */
export class SelectStoreAction extends Action({
  key: "store.select",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly selections: StoreSelectionRecordService,
    private readonly stores: StoreRecordService,
  ) {
    super();
  }

  /** Documents the SelectStoreAction handle declaration in this file. */
  async handle(input: SelectStoreInput, ctx: ActionContext): Promise<StoreView> {
    await this.access.requireStore(ctx.actor, input.storeId);
    if (ctx.actor.kind !== ActorKind.User) throw new Error("unauthenticated");
    const current = await this.selections.byUser(ctx.actor.id);
    if (current) await this.selections.update({ id: current.id }, { storeId: input.storeId });
    else await this.selections.insert({ userId: ctx.actor.id, storeId: input.storeId });
    const store = await this.stores.findOneOrFail({ id: input.storeId });
    return StoreView.create({ id: store.id, name: store.name, status: store.status });
  }
}
