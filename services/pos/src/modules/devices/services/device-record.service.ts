/**
 * Stackra file contract:
 * Purpose: Read and write the current tenant's tills.
 * Boundary: persistence only. Isolation is the tenant policy.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { Device } from "#modules/devices/models/device.model";

/** Device rows of the running tenant. */
export class DeviceRecordService extends CrudService<Device> {}
