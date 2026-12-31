/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's store grants.
 * Boundary: persistence only. Isolation is the tenant policy.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { StoreGrant } from "#modules/access/models/store-grant.model";

/** Grant rows of the running tenant. */
export class StoreGrantRecordService extends CrudService<StoreGrant> {
  /** Live grants for one staff user. */
  activeFor(userId: PublicId<"usr">): Promise<StoreGrant[]> {
    return this.find({ userId, active: true });
  }
}
