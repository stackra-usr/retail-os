/**
 * Stackra file contract:
 * Purpose: Inventory module exports.
 * Boundary: stock persistence and movement rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { InventoryService } from "#modules/inventory/services/inventory.service";
import { StockLevelRecordService } from "#modules/inventory/services/stock-level-record.service";
import { StockMovementRecordService } from "#modules/inventory/services/stock-movement-record.service";

/** Documents the InventoryModule declaration in this file. */
export class InventoryModule extends Module({
  exports: [InventoryService, StockLevelRecordService, StockMovementRecordService],
}) {}
