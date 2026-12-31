/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's till sessions.
 * Boundary: persistence only. Isolation is the tenant policy.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { TillSession } from "#modules/devices/models/till-session.model";

/** Till session rows of the running tenant. */
export class TillSessionRecordService extends CrudService<TillSession> {
  /** Lock the session for one device. */
  lockByDevice(deviceId: PublicId<"dev">): Promise<TillSession> {
    return this.lock({ deviceId });
  }
}
