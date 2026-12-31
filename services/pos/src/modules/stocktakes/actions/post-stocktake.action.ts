/**
 * Stackra file contract:
 * Purpose: Post counted stocktake lines whose captured version is still current.
 * Boundary: stale counts stay pending for recount. Uncounted lines are skipped.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { InventoryService } from "#modules/inventory/services/inventory.service";
import type { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import type { StockMovementRecordService } from "#modules/inventory/services/stock-movement-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import { StocktakeRejectedError } from "#modules/stocktakes/errors/stocktake-rejected.error";
import type { PostStocktakeInput } from "#modules/stocktakes/schemas/post-stocktake-input.schema";
import { PostStocktakeOutput } from "#modules/stocktakes/schemas/post-stocktake-output.schema";
import type { StocktakeLineRecordService } from "#modules/stocktakes/services/stocktake-line-record.service";
import type { StocktakeRecordService } from "#modules/stocktakes/services/stocktake-record.service";
import type { StocktakeService } from "#modules/stocktakes/services/stocktake.service";

/** Post one stocktake. */
export class PostStocktakeAction extends Action({
  key: "stocktake.post",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly stocktakes: StocktakeRecordService,
    private readonly lines: StocktakeLineRecordService,
    private readonly rules: StocktakeService,
    private readonly stock: StockLevelRecordService,
    private readonly movements: StockMovementRecordService,
    private readonly inventory: InventoryService,
  ) {
    super();
  }

  /** Documents the PostStocktakeAction handle declaration in this file. */
  async handle(input: PostStocktakeInput, ctx: ActionContext): Promise<PostStocktakeOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw StocktakeRejectedError.create();
    const stocktake = await this.stocktakes.findOne({ id: input.stocktakeId });
    if (!stocktake || stocktake.state !== "open") throw StocktakeRejectedError.create();
    await this.access.requireStore(ctx.actor, stocktake.storeId);
    const rows = await this.lines.forStocktake(stocktake.id);
    let posted = 0;
    let recount = 0;
    for (const line of rows.toSorted((a, b) => a.sku.localeCompare(b.sku))) {
      const level = await this.stock.lockSku(stocktake.storeId, line.sku);
      const decision = this.rules.decision(line.counted, line.capturedVersion, level.version);
      if (decision === "skip") continue;
      if (decision === "recount") {
        recount += 1;
        continue;
      }
      if (line.counted === null) continue;
      const delta = line.counted - level.onHand;
      const next = this.inventory.apply(level.onHand, delta, level.version, level.version);
      await this.stock.update({ id: level.id }, { onHand: next, version: level.version + 1 });
      if (delta !== 0) {
        await this.movements.insert({
          storeId: stocktake.storeId,
          sku: line.sku,
          delta,
          reason: "stocktake",
          saleId: "",
        });
      }
      posted += 1;
    }
    if (recount === 0) await this.stocktakes.update({ id: stocktake.id }, { state: "posted" });
    return PostStocktakeOutput.create({ stocktakeId: stocktake.id, posted, recount });
  }
}
