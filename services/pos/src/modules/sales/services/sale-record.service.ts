/**
 * Stackra file contract:
 * Purpose: Read and write sales.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Sale } from "#modules/sales/models/sale.model";

/** Sale rows of the running tenant. */
export class SaleRecordService extends CrudService<Sale> {
  /** Prior sale for a request key. */
  byRequestKey(requestKey: string): Promise<Sale | null> {
    return this.findOne({ requestKey });
  }
}
