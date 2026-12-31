/**
 * Stackra file contract:
 * Purpose: Shifts module exports.
 * Boundary: shift and drawer persistence.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { DrawerMovementRecordService } from "#modules/shifts/services/drawer-movement-record.service";
import { ShiftRecordService } from "#modules/shifts/services/shift-record.service";
import { ShiftService } from "#modules/shifts/services/shift.service";

/** Shifts module. */
export class ShiftsModule extends Module({
  exports: [ShiftService, ShiftRecordService, DrawerMovementRecordService],
}) {}
