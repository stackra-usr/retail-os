/**
 * Stackra file contract:
 * Purpose: Stores module exports.
 * Boundary: persistence and live store access loading.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import { StoreRecordService } from "#modules/stores/services/store-record.service";

/** Documents the StoresModule declaration in this file. */
export class StoresModule extends Module({
  exports: [StoreRecordService, StaffAccessLoaderService],
}) {}
