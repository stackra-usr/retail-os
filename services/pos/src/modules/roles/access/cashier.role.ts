/**
 * Stackra file contract:
 * Purpose: Cashier role grants.
 * Boundary: permission bundle only.
 * Runtime: isomorphic
 * Governing contract: ADR 0208
 */
import { Role } from "@stackra/iam";
import { ProductPermissions } from "#modules/catalog/access/product.permissions";
import { DevicePermissions } from "#modules/devices/access/device.permissions";
import { PaymentPermissions } from "#modules/payments/access/payment.permissions";
import { ReceiptPermissions } from "#modules/receipts/access/receipt.permissions";
import { SalePermissions } from "#modules/sales/access/sale.permissions";
import { ShiftPermissions } from "#modules/shifts/access/shift.permissions";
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
    ProductPermissions.scan,
    ShiftPermissions.open,
    ShiftPermissions.close,
    SalePermissions.finalize,
    ReceiptPermissions.reprint,
    PaymentPermissions.record,
    PaymentPermissions.resolve,
  ],
}) {}
