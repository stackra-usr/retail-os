/**
 * Stackra file contract:
 * Purpose: Start a stocktake and capture current stock versions.
 * Boundary: live store grant. Uncounted lines stay null.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import { StocktakeRejectedError } from "#modules/stocktakes/errors/stocktake-rejected.error";
import type { StartStocktakeInput } from "#modules/stocktakes/schemas/start-stocktake-input.schema";
import { StartStocktakeOutput } from "#modules/stocktakes/schemas/start-stocktake-output.schema";
import type { StocktakeLineRecordService } from "#modules/stocktakes/services/stocktake-line-record.service";
import type { StocktakeRecordService } from "#modules/stocktakes/services/stocktake-record.service";

/** Start one stocktake. */
export class StartStocktakeAction extends Action({
  key: "stocktake.start",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly stocktakes: StocktakeRecordService,
    private readonly lines: StocktakeLineRecordService,
    private readonly stock: StockLevelRecordService,
  ) {
    super();
  }

  /** Documents the StartStocktakeAction handle declaration in this file. */
  async handle(input: StartStocktakeInput, ctx: ActionContext): Promise<StartStocktakeOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw StocktakeRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const stocktake = await this.stocktakes.insert({ storeId: input.storeId, state: "open" });
    const levels = await this.stock.find({ storeId: input.storeId });
    for (const level of levels) {
      await this.lines.insert({
        stocktakeId: stocktake.id,
        sku: level.sku,
        counted: null,
        capturedVersion: level.version,
      });
    }
    return StartStocktakeOutput.create({ stocktakeId: stocktake.id });
  }
}
