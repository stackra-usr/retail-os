/**
 * Stackra file contract:
 * Purpose: Append drawer movements.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { DrawerMovement } from "#modules/shifts/models/drawer-movement.model";

/** Drawer movement rows of the running tenant. */
export class DrawerMovementRecordService extends CrudService<DrawerMovement> {
  /** Movements for one shift. */
  forShift(shiftId: PublicId<"shf">): Promise<DrawerMovement[]> {
    return this.find({ shiftId });
  }
}
