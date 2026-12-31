/**
 * Stackra file contract:
 * Purpose: List stores the signed-in staff member may enter.
 * Boundary: live grants. Empty when authorization cannot be established.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import type { ListStoresInput } from "#modules/stores/schemas/list-stores-input.schema";
import { ListStoresOutput } from "#modules/stores/schemas/list-stores-output.schema";
import { StoreView } from "#modules/stores/schemas/store-view.schema";
import type { StoreRecordService } from "#modules/stores/services/store-record.service";

/** Authenticated store list. */
export class ListStoresQuery extends Query({
  key: "store.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly stores: StoreRecordService,
  ) {
    super();
  }

  /** Documents the ListStoresQuery handle declaration in this file. */
  async handle(_input: ListStoresInput, ctx: QueryContext): Promise<ListStoresOutput> {
    const allowed = await this.access.listStores(ctx.actor);
    const ids = new Set(allowed.map((store) => store.id));
    const rows = await this.stores.find({});
    return ListStoresOutput.create({
      stores: rows
        .filter((store) => ids.has(store.id))
        .map((store) => StoreView.create({ id: store.id, name: store.name, status: store.status })),
    });
  }
}
