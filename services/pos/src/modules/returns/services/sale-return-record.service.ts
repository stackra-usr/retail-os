/**
 * Stackra file contract:
 * Purpose: Write sale returns.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { SaleReturn } from "#modules/returns/models/sale-return.model";

/** Sale return rows of the running tenant. */
export class SaleReturnRecordService extends CrudService<SaleReturn> {
  /** Prior returns for one sale. */
  forSale(saleId: PublicId<"sal">): Promise<SaleReturn[]> {
    return this.find({ saleId });
  }
}
