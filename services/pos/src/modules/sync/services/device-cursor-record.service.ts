/**
 * Stackra file contract:
 * Purpose: Read and write device sequence cursors.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { CrudService } from "@stackra/database";
import type { DeviceCursor } from "#modules/sync/models/device-cursor.model";

/** Device cursor rows of the running tenant. */
export class DeviceCursorRecordService extends CrudService<DeviceCursor> {
  /** Cursor for a device. */
  byDevice(deviceId: PublicId<"dev">): Promise<DeviceCursor | null> {
    return this.findOne({ deviceId });
  }
}
