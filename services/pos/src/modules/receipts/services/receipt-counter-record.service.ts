/**
 * Stackra file contract:
 * Purpose: Lock and advance the tenant receipt counter.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { ReceiptCounter } from "#modules/receipts/models/receipt-counter.model";

/** Receipt counter rows of the running tenant. */
export class ReceiptCounterRecordService extends CrudService<ReceiptCounter> {
  /** The tenant counter, if it exists. */
  current(): Promise<ReceiptCounter | null> {
    return this.findOne({});
  }

  /** Lock the tenant counter. */
  lockCounter(id: ReceiptCounter["id"]): Promise<ReceiptCounter> {
    return this.lock({ id });
  }
}
