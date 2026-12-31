/**
 * Stackra file contract:
 * Purpose: Read and write store consent grants.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { ConsentGrant } from "#modules/consent/models/consent-grant.model";

/** Consent grant rows of the running tenant. */
export class ConsentGrantRecordService extends CrudService<ConsentGrant> {
  /** Current grant for an app at a store. */
  current(appKey: string, storeId: string): Promise<ConsentGrant | null> {
    return this.findOne({ appKey, storeId, active: true });
  }
}
