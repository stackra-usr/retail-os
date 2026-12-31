/**
 * Stackra file contract:
 * Purpose: Owner role grants.
 * Boundary: permission bundle only. Who holds it is IAM data.
 * Runtime: isomorphic
 * Governing contract: ADR 0208
 */
import { Role } from "@stackra/iam";
import { GrantPermissions } from "#modules/access/access/grant.permissions";
import { DevicePermissions } from "#modules/devices/access/device.permissions";
import { OrganizationPermissions } from "#modules/organizations/access/organization.permissions";
import { InvitationPermissions } from "#modules/staff/access/invitation.permissions";
import { StorePermissions } from "#modules/stores/access/store.permissions";

/** Organization owner. */
export class OwnerRole extends Role({
  grants: [
    OrganizationPermissions.bootstrap,
    StorePermissions.read,
    StorePermissions.list,
    StorePermissions.selected,
    StorePermissions.create,
    StorePermissions.select,
    InvitationPermissions.create,
    InvitationPermissions.accept,
    GrantPermissions.revoke,
    DevicePermissions.enroll,
    DevicePermissions.enroll_pin,
    DevicePermissions.switch,
    DevicePermissions.lock,
    DevicePermissions.revoke,
  ],
}) {}
