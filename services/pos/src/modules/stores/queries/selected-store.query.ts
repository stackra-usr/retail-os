/**
 * Stackra file contract:
 * Purpose: Read the selected store if the live grant still allows it.
 * Boundary: a revoked grant yields no selection.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import type { SettingsReader } from "@stackra/settings";
import { PosMarketSettings } from "#modules/checkout/settings/pos-market.settings";
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import type { StoreSelectionRecordService } from "#modules/access/services/store-selection-record.service";
import type { SelectedStoreInput } from "#modules/stores/schemas/selected-store-input.schema";
import { SelectedStoreOutput } from "#modules/stores/schemas/selected-store-output.schema";
import { StoreView } from "#modules/stores/schemas/store-view.schema";
import type { StoreRecordService } from "#modules/stores/services/store-record.service";

/** Currently selected store. */
export class SelectedStoreQuery extends Query({
  key: "store.selected",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly selections: StoreSelectionRecordService,
    private readonly stores: StoreRecordService,
    private readonly settings: SettingsReader,
  ) {
    super();
  }

  /** Documents the SelectedStoreQuery handle declaration in this file. */
  async handle(_input: SelectedStoreInput, ctx: QueryContext): Promise<SelectedStoreOutput> {
    if (ctx.actor.kind !== ActorKind.User)
      return SelectedStoreOutput.create({ store: null, canManageStorefront: false, currency: "" });
    const selection = await this.selections.byUser(ctx.actor.id);
    if (!selection)
      return SelectedStoreOutput.create({ store: null, canManageStorefront: false, currency: "" });
    const decision = await this.access.decide(ctx.actor, selection.storeId);
    if (!decision.allowed)
      return SelectedStoreOutput.create({ store: null, canManageStorefront: false, currency: "" });
    const store = await this.stores.findOne({ id: selection.storeId });
    if (!store)
      return SelectedStoreOutput.create({ store: null, canManageStorefront: false, currency: "" });
    return SelectedStoreOutput.create({
      canManageStorefront: decision.role === "owner" && store.status === "open",
      currency: (await this.settings.get(PosMarketSettings)).currency,
      store: StoreView.create({ id: store.id, name: store.name, status: store.status }),
    });
  }
}
