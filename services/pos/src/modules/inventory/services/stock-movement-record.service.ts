/**
 * Stackra file contract:
 * Purpose: Append stock movements.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { StockMovement } from "#modules/inventory/models/stock-movement.model";

/** Stock movement rows of the running tenant. */
export class StockMovementRecordService extends CrudService<StockMovement> {}
