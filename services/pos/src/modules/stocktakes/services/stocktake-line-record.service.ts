/**
 * Stackra file contract:
 * Purpose: Read and write stocktake lines.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { StocktakeLine } from "#modules/stocktakes/models/stocktake-line.model";

/** Stocktake line rows of the running tenant. */
export class StocktakeLineRecordService extends CrudService<StocktakeLine> {
  /** Lines of one stocktake. */
  forStocktake(stocktakeId: PublicId<"stt">): Promise<StocktakeLine[]> {
    return this.find({ stocktakeId });
  }
}
