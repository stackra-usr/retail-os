/**
 * Stackra file contract:
 * Purpose: Store manager role grants.
 * Boundary: permission bundle only.
 * Runtime: isomorphic
 * Governing contract: ADR 0208
 */
import { Role } from "@stackra/iam";
import { DevicePermissions } from "#modules/devices/access/device.permissions";
import { StorePermissions } from "#modules/stores/access/store.permissions";

/** Store manager. */
export class StoreManagerRole extends Role({
  grants: [
    StorePermissions.read,
    StorePermissions.list,
    StorePermissions.selected,
    StorePermissions.select,
    DevicePermissions.enroll,
    DevicePermissions.enroll_pin,
    DevicePermissions.switch,
    DevicePermissions.lock,
  ],
}) {}
