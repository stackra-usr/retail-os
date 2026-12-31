/**
 * Stackra file contract:
 * Purpose: Owner role grants.
 * Boundary: permission bundle only. Who holds it is IAM data.
 * Runtime: isomorphic
 * Governing contract: ADR 0208
 */
import { Role } from "@stackra/iam";
import { GrantPermissions } from "#modules/access/access/grant.permissions";
import { ProductPermissions } from "#modules/catalog/access/product.permissions";
import { DevicePermissions } from "#modules/devices/access/device.permissions";
import { OrganizationPermissions } from "#modules/organizations/access/organization.permissions";
import { PaymentPermissions } from "#modules/payments/access/payment.permissions";
import { ReceiptPermissions } from "#modules/receipts/access/receipt.permissions";
import { SaleReturnPermissions } from "#modules/returns/access/sale-return.permissions";
import { SalePermissions } from "#modules/sales/access/sale.permissions";
import { ShiftPermissions } from "#modules/shifts/access/shift.permissions";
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
    ProductPermissions.scan,
    ProductPermissions.create,
    ShiftPermissions.open,
    ShiftPermissions.close,
    ShiftPermissions.approve,
    SalePermissions.finalize,
    ReceiptPermissions.reprint,
    SaleReturnPermissions.refund,
    PaymentPermissions.record,
    PaymentPermissions.resolve,
  ],
}) {}
