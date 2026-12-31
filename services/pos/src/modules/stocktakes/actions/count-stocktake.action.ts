/**
 * Stackra file contract:
 * Purpose: Record a counted quantity on an open stocktake.
 * Boundary: live store grant.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import { StocktakeRejectedError } from "#modules/stocktakes/errors/stocktake-rejected.error";
import type { CountStocktakeInput } from "#modules/stocktakes/schemas/count-stocktake-input.schema";
import { CountStocktakeOutput } from "#modules/stocktakes/schemas/count-stocktake-output.schema";
import type { StocktakeLineRecordService } from "#modules/stocktakes/services/stocktake-line-record.service";
import type { StocktakeRecordService } from "#modules/stocktakes/services/stocktake-record.service";

/** Count one SKU. */
export class CountStocktakeAction extends Action({
  key: "stocktake.count",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly stocktakes: StocktakeRecordService,
    private readonly lines: StocktakeLineRecordService,
  ) {
    super();
  }

  /** Documents the CountStocktakeAction handle declaration in this file. */
  async handle(input: CountStocktakeInput, ctx: ActionContext): Promise<CountStocktakeOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw StocktakeRejectedError.create();
    const stocktake = await this.stocktakes.findOne({ id: input.stocktakeId });
    if (!stocktake || stocktake.state !== "open") throw StocktakeRejectedError.create();
    await this.access.requireStore(ctx.actor, stocktake.storeId);
    const line = await this.lines.findOne({ stocktakeId: stocktake.id, sku: input.sku });
    if (!line) throw StocktakeRejectedError.create();
    await this.lines.update({ id: line.id }, { counted: input.counted });
    return CountStocktakeOutput.create({ sku: input.sku, counted: input.counted });
  }
}
