/**
 * Stackra file contract:
 * Purpose: Read and write issued receipts.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { Receipt } from "#modules/receipts/models/receipt.model";

/** Receipt rows of the running tenant. */
export class ReceiptRecordService extends CrudService<Receipt> {
  /** Receipt for a sale. */
  bySale(saleId: PublicId<"sal">): Promise<Receipt | null> {
    return this.findOne({ saleId });
  }
}
