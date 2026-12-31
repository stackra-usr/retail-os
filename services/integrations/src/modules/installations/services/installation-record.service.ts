/**
 * Stackra file contract:
 * Purpose: Read and write store installations.
 * Boundary: persistence only. Credential references only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Installation } from "#modules/installations/models/installation.model";

/** Installation rows of the running tenant. */
export class InstallationRecordService extends CrudService<Installation> {
  /** Installation for an app at a store. */
  byAppStore(appKey: string, storeId: string): Promise<Installation | null> {
    return this.findOne({ appKey, storeId });
  }
}
