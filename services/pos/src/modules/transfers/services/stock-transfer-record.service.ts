/**
 * Stackra file contract:
 * Purpose: Read and write stock transfers.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { StockTransfer } from "#modules/transfers/models/stock-transfer.model";

/** Stock transfer rows of the running tenant. */
export class StockTransferRecordService extends CrudService<StockTransfer> {}
