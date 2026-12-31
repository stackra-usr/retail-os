/**
 * Stackra file contract:
 * Purpose: Read and write hashed staff PINs.
 * Boundary: persistence only. PIN digits never enter this service.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { StaffPin } from "#modules/devices/models/staff-pin.model";

/** Staff PIN rows of the running tenant. */
export class StaffPinRecordService extends CrudService<StaffPin> {
  /** PIN hash for a staff user, if enrolled. */
  byUser(userId: PublicId<"usr">): Promise<StaffPin | null> {
    return this.findOne({ userId });
  }
}
