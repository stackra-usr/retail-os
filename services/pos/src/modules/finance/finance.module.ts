/**
 * Stackra file contract:
 * Purpose: Finance module exports.
 * Boundary: ledger persistence and balance rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { LedgerEntryRecordService } from "#modules/finance/services/ledger-entry-record.service";
import { LedgerService } from "#modules/finance/services/ledger.service";

/** Documents the FinanceModule declaration in this file. */
export class FinanceModule extends Module({
  exports: [LedgerService, LedgerEntryRecordService],
}) {}
