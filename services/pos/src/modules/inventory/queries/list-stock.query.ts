/**
 * Stackra file contract:
 * Purpose: List stock levels for one store.
 * Boundary: live store grant.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { StockRejectedError } from "#modules/inventory/errors/stock-rejected.error";
import type { ListStockInput } from "#modules/inventory/schemas/list-stock-input.schema";
import { ListStockOutput } from "#modules/inventory/schemas/list-stock-output.schema";
import { StockView } from "#modules/inventory/schemas/stock-view.schema";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Authenticated stock list. */
export class ListStockQuery extends Query({
  key: "stock.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly stock: StockLevelRecordService,
  ) {
    super();
  }

  /** Documents the ListStockQuery handle declaration in this file. */
  async handle(input: ListStockInput, ctx: QueryContext): Promise<ListStockOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw StockRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const rows = await this.stock.find({ storeId: input.storeId });
    return ListStockOutput.create({
      levels: rows
        .toSorted((a, b) => a.sku.localeCompare(b.sku))
        .map((row) => StockView.create({ sku: row.sku, onHand: row.onHand, version: row.version })),
    });
  }
}
