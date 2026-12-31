/**
 * Stackra file contract:
 * Purpose: List stocktakes for one store.
 * Boundary: live store grant.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { StocktakeRejectedError } from "#modules/stocktakes/errors/stocktake-rejected.error";
import type { ListStocktakesInput } from "#modules/stocktakes/schemas/list-stocktakes-input.schema";
import { ListStocktakesOutput } from "#modules/stocktakes/schemas/list-stocktakes-output.schema";
import { StocktakeView } from "#modules/stocktakes/schemas/stocktake-view.schema";
import type { StocktakeRecordService } from "#modules/stocktakes/services/stocktake-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Authenticated stocktake list. */
export class ListStocktakesQuery extends Query({
  key: "stocktake.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly stocktakes: StocktakeRecordService,
  ) {
    super();
  }

  /** Documents the ListStocktakesQuery handle declaration in this file. */
  async handle(input: ListStocktakesInput, ctx: QueryContext): Promise<ListStocktakesOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw StocktakeRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const rows = await this.stocktakes.find({ storeId: input.storeId });
    return ListStocktakesOutput.create({
      stocktakes: rows.map((row) =>
        StocktakeView.create({
          stocktakeId: row.id,
          storeId: row.storeId,
          state: row.state,
        }),
      ),
    });
  }
}
