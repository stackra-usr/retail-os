/**
 * Stackra file contract:
 * Purpose: Purchasing module exports.
 * Boundary: purchase order persistence and delivery rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { PurchaseOrderRecordService } from "#modules/purchasing/services/purchase-order-record.service";
import { PurchasingService } from "#modules/purchasing/services/purchasing.service";

/** Documents the PurchasingModule declaration in this file. */
export class PurchasingModule extends Module({
  exports: [PurchasingService, PurchaseOrderRecordService],
}) {}
