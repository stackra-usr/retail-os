/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's stores.
 * Boundary: persistence only. Isolation is the tenant policy.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { SortDirection } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { RetailStore } from "#modules/stores/models/retail-store.model";

/** Store rows of the running tenant. */
export class StoreRecordService extends CrudService<RetailStore> {
  /** Open stores, oldest first. */
  open(): Promise<RetailStore[]> {
    return this.find({ status: "open" }, { orderBy: { createdAt: SortDirection.Asc } });
  }
}
