/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's store selections.
 * Boundary: persistence only. Isolation is the tenant policy.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { StoreSelection } from "#modules/access/models/store-selection.model";

/** Store selection rows of the running tenant. */
export class StoreSelectionRecordService extends CrudService<StoreSelection> {
  /** The selection for one staff user, if any. */
  byUser(userId: PublicId<"usr">): Promise<StoreSelection | null> {
    return this.findOne({ userId });
  }
}
