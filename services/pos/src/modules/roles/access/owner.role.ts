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
import { CustomerPermissions } from "#modules/customers/access/customer.permissions";
import { DevicePermissions } from "#modules/devices/access/device.permissions";
import { LedgerPermissions } from "#modules/finance/access/ledger.permissions";
import { StockPermissions } from "#modules/inventory/access/stock.permissions";
import { LoyaltyPermissions } from "#modules/loyalty/access/loyalty.permissions";
import { OrganizationPermissions } from "#modules/organizations/access/organization.permissions";
import { PaymentPermissions } from "#modules/payments/access/payment.permissions";
import { PromotionPermissions } from "#modules/promotions/access/promotion.permissions";
import { PurchasePermissions } from "#modules/purchasing/access/purchase.permissions";
import { ReceiptPermissions } from "#modules/receipts/access/receipt.permissions";
import { ReportPermissions } from "#modules/reporting/access/report.permissions";
import { SaleReturnPermissions } from "#modules/returns/access/sale-return.permissions";
import { SalePermissions } from "#modules/sales/access/sale.permissions";
import { ShiftPermissions } from "#modules/shifts/access/shift.permissions";
import { InvitationPermissions } from "#modules/staff/access/invitation.permissions";
import { StocktakePermissions } from "#modules/stocktakes/access/stocktake.permissions";
import { StorePermissions } from "#modules/stores/access/store.permissions";
import { SupplierPermissions } from "#modules/suppliers/access/supplier.permissions";
import { SyncPermissions } from "#modules/sync/access/sync.permissions";
import { TransferPermissions } from "#modules/transfers/access/transfer.permissions";

/** Documents the OwnerRole declaration in this file. */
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
    ProductPermissions.list,
    ProductPermissions.create,
    ProductPermissions.seed,
    StockPermissions.list,
    StockPermissions.receive,
    ShiftPermissions.open,
    ShiftPermissions.close,
    ShiftPermissions.approve,
    ShiftPermissions.list,
    ShiftPermissions.cash,
    SalePermissions.finalize,
    SalePermissions.list,
    SalePermissions.outbox,
    CustomerPermissions.list,
    CustomerPermissions.create,
    CustomerPermissions.update,
    PromotionPermissions.list,
    PromotionPermissions.create,
    LoyaltyPermissions.read,
    LoyaltyPermissions.earn,
    LoyaltyPermissions.redeem,
    SupplierPermissions.list,
    SupplierPermissions.create,
    SupplierPermissions.approve,
    PurchasePermissions.list,
    PurchasePermissions.create,
    PurchasePermissions.receive,
    TransferPermissions.list,
    TransferPermissions.create,
    StocktakePermissions.list,
    StocktakePermissions.start,
    StocktakePermissions.count,
    StocktakePermissions.post,
    ReportPermissions.net,
    LedgerPermissions.post,
    SyncPermissions.apply,
    ReceiptPermissions.reprint,
    SaleReturnPermissions.refund,
    PaymentPermissions.record,
    PaymentPermissions.resolve,
  ],
}) {}
