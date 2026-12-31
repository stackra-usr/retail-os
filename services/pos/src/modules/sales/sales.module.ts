/**
 * Stackra file contract:
 * Purpose: Sales module exports.
 * Boundary: sale persistence and cash checkout planning.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { CashCheckoutService } from "#modules/sales/services/cash-checkout.service";
import { SaleAuditRecordService } from "#modules/sales/services/sale-audit-record.service";
import { SaleLineRecordService } from "#modules/sales/services/sale-line-record.service";
import { SaleOutboxRecordService } from "#modules/sales/services/sale-outbox-record.service";
import { SaleRecordService } from "#modules/sales/services/sale-record.service";
import { SaleService } from "#modules/sales/services/sale.service";

/** Documents the SalesModule declaration in this file. */
export class SalesModule extends Module({
  exports: [
    SaleService,
    CashCheckoutService,
    SaleRecordService,
    SaleLineRecordService,
    SaleAuditRecordService,
    SaleOutboxRecordService,
  ],
}) {}
