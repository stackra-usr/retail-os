/**
 * Stackra file contract:
 * Purpose: Returns module exports.
 * Boundary: refund persistence and remaining-tender rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { ReturnService } from "#modules/returns/services/return.service";
import { SaleReturnRecordService } from "#modules/returns/services/sale-return-record.service";

/** Returns module. */
export class ReturnsModule extends Module({
  exports: [ReturnService, SaleReturnRecordService],
}) {}
