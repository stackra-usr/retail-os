/**
 * Stackra file contract:
 * Purpose: Read and lock stock levels for checkout.
 * Boundary: persistence only. Callers lock SKUs in stable order.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { StockLevel } from "#modules/inventory/models/stock-level.model";

/** Stock rows of the running tenant. */
export class StockLevelRecordService extends CrudService<StockLevel> {
  /** Lock one store SKU for update. */
  lockSku(storeId: PublicId<"sto">, sku: string): Promise<StockLevel> {
    return this.lock({ storeId, sku });
  }

  /** Current stock for one store SKU. */
  byStoreSku(storeId: PublicId<"sto">, sku: string): Promise<StockLevel | null> {
    return this.findOne({ storeId, sku });
  }
}
