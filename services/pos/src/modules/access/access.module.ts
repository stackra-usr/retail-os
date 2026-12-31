/**
 * Stackra file contract:
 * Purpose: Access module exports.
 * Boundary: live grant checks and grant persistence.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { StaffAccessService } from "#modules/access/services/staff-access.service";
import { StoreGrantRecordService } from "#modules/access/services/store-grant-record.service";
import { StoreSelectionRecordService } from "#modules/access/services/store-selection-record.service";

/** Documents the AccessModule declaration in this file. */
export class AccessModule extends Module({
  exports: [StaffAccessService, StoreGrantRecordService, StoreSelectionRecordService],
}) {}
