/**
 * Stackra file contract:
 * Purpose: Stocktakes module exports.
 * Boundary: count persistence and stale-count rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { StocktakeLineRecordService } from "#modules/stocktakes/services/stocktake-line-record.service";
import { StocktakeRecordService } from "#modules/stocktakes/services/stocktake-record.service";
import { StocktakeService } from "#modules/stocktakes/services/stocktake.service";

/** Documents the StocktakesModule declaration in this file. */
export class StocktakesModule extends Module({
  exports: [StocktakeService, StocktakeRecordService, StocktakeLineRecordService],
}) {}
