/**
 * Stackra file contract:
 * Purpose: Write sale outbox rows in the sale transaction.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { SaleOutbox } from "#modules/sales/models/sale-outbox.model";

/** Sale outbox rows of the running tenant. */
export class SaleOutboxRecordService extends CrudService<SaleOutbox> {}
