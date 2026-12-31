/**
 * Stackra file contract:
 * Purpose: Transfers module exports.
 * Boundary: transfer persistence and two-store rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { StockTransferRecordService } from "#modules/transfers/services/stock-transfer-record.service";
import { TransferService } from "#modules/transfers/services/transfer.service";

/** Documents the TransfersModule declaration in this file. */
export class TransfersModule extends Module({
  exports: [TransferService, StockTransferRecordService],
}) {}
