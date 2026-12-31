/**
 * Stackra file contract:
 * Purpose: Devices module exports.
 * Boundary: till persistence.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { DeviceRecordService } from "#modules/devices/services/device-record.service";
import { TillAccessService } from "#modules/devices/services/till-access.service";
import { TillSessionRecordService } from "#modules/devices/services/till-session-record.service";

/** Devices module. */
export class DevicesModule extends Module({
  exports: [DeviceRecordService, TillSessionRecordService, TillAccessService],
}) {}
