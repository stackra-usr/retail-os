/**
 * Stackra file contract:
 * Purpose: Read and lock shifts.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { Shift } from "#modules/shifts/models/shift.model";

/** Shift rows of the running tenant. */
export class ShiftRecordService extends CrudService<Shift> {
  /** Open shift for a device, if any. */
  openForDevice(deviceId: PublicId<"dev">): Promise<Shift | null> {
    return this.findOne({ deviceId, state: "open" });
  }

  /** Lock one shift. */
  lockShift(id: PublicId<"shf">): Promise<Shift> {
    return this.lock({ id });
  }
}
