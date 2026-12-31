/**
 * Stackra file contract:
 * Purpose: Receipts module exports.
 * Boundary: receipt identity and numbering.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { ReceiptCounterRecordService } from "#modules/receipts/services/receipt-counter-record.service";
import { ReceiptRecordService } from "#modules/receipts/services/receipt-record.service";
import { ReceiptService } from "#modules/receipts/services/receipt.service";

/** Documents the ReceiptsModule declaration in this file. */
export class ReceiptsModule extends Module({
  exports: [ReceiptService, ReceiptRecordService, ReceiptCounterRecordService],
}) {}
