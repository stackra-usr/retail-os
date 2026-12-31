/**
 * Stackra file contract:
 * Purpose: Read and write stocktakes.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Stocktake } from "#modules/stocktakes/models/stocktake.model";

/** Stocktake rows of the running tenant. */
export class StocktakeRecordService extends CrudService<Stocktake> {}
