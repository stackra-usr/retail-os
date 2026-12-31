/**
 * Stackra file contract:
 * Purpose: Read-only auditor role grants.
 * Boundary: permission bundle only.
 * Runtime: isomorphic
 * Governing contract: ADR 0208
 */
import { Role } from "@stackra/iam";
import { ProductPermissions } from "#modules/catalog/access/product.permissions";
import { CustomerPermissions } from "#modules/customers/access/customer.permissions";
import { StockPermissions } from "#modules/inventory/access/stock.permissions";
import { LoyaltyPermissions } from "#modules/loyalty/access/loyalty.permissions";
import { PromotionPermissions } from "#modules/promotions/access/promotion.permissions";
import { PurchasePermissions } from "#modules/purchasing/access/purchase.permissions";
import { ReportPermissions } from "#modules/reporting/access/report.permissions";
import { SalePermissions } from "#modules/sales/access/sale.permissions";
import { ShiftPermissions } from "#modules/shifts/access/shift.permissions";
import { StorePermissions } from "#modules/stores/access/store.permissions";
import { StocktakePermissions } from "#modules/stocktakes/access/stocktake.permissions";
import { SupplierPermissions } from "#modules/suppliers/access/supplier.permissions";
import { TransferPermissions } from "#modules/transfers/access/transfer.permissions";

/** Documents the AuditorRole declaration in this file. */
export class AuditorRole extends Role({
  grants: [
    StorePermissions.read,
    StorePermissions.list,
    StorePermissions.selected,
    ProductPermissions.scan,
    ProductPermissions.list,
    StockPermissions.list,
    SalePermissions.list,
    SalePermissions.outbox,
    ShiftPermissions.list,
    CustomerPermissions.list,
    PromotionPermissions.list,
    SupplierPermissions.list,
    PurchasePermissions.list,
    TransferPermissions.list,
    StocktakePermissions.list,
    LoyaltyPermissions.read,
    ReportPermissions.net,
  ],
}) {}
