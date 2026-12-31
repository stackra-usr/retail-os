/**
 * Stackra file contract:
 * Purpose: Sync module exports.
 * Boundary: device sequence persistence and recovery rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { DeviceCursorRecordService } from "#modules/sync/services/device-cursor-record.service";
import { SyncService } from "#modules/sync/services/sync.service";

/** Documents the SyncModule declaration in this file. */
export class SyncModule extends Module({
  exports: [SyncService, DeviceCursorRecordService],
}) {}
