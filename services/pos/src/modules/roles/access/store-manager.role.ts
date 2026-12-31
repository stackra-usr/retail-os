/**
 * Stackra file contract:
 * Purpose: Store manager role grants.
 * Boundary: permission bundle only.
 * Runtime: isomorphic
 * Governing contract: ADR 0208
 */
import { Role } from "@stackra/iam";
import { ProductPermissions } from "#modules/catalog/access/product.permissions";
import { DevicePermissions } from "#modules/devices/access/device.permissions";
import { PaymentPermissions } from "#modules/payments/access/payment.permissions";
import { ReceiptPermissions } from "#modules/receipts/access/receipt.permissions";
import { SaleReturnPermissions } from "#modules/returns/access/sale-return.permissions";
import { SalePermissions } from "#modules/sales/access/sale.permissions";
import { ShiftPermissions } from "#modules/shifts/access/shift.permissions";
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
