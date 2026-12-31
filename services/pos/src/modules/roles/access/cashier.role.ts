/**
 * Stackra file contract:
 * Purpose: Cashier role grants.
 * Boundary: permission bundle only.
 * Runtime: isomorphic
 * Governing contract: ADR 0208
 */
import { Role } from "@stackra/iam";
import { DevicePermissions } from "#modules/devices/access/device.permissions";
import { InvitationPermissions } from "#modules/staff/access/invitation.permissions";
import { StorePermissions } from "#modules/stores/access/store.permissions";

/** Cashier. */
export class CashierRole extends Role({
  grants: [
    StorePermissions.read,
    StorePermissions.list,
    StorePermissions.selected,
    StorePermissions.select,
    InvitationPermissions.accept,
    DevicePermissions.enroll_pin,
    DevicePermissions.switch,
    DevicePermissions.lock,
  ],
}) {}
