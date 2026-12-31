/**
 * Stackra file contract:
 * Purpose: Write sale line snapshots.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { SaleLine } from "#modules/sales/models/sale-line.model";

/** Sale line rows of the running tenant. */
export class SaleLineRecordService extends CrudService<SaleLine> {
  /** Snapshot lines for one sale. */
  forSale(saleId: PublicId<"sal">): Promise<SaleLine[]> {
    return this.find({ saleId });
  }
}
