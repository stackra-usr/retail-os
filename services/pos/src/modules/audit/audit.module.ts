/**
 * Stackra file contract:
 * Purpose: Audit module exports.
 * Boundary: bootstrap evidence.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { ApprovalService } from "#modules/audit/services/approval.service";
import { BootstrapRecordService } from "#modules/audit/services/bootstrap-record.service";

/** Audit module. */
export class AuditModule extends Module({
  exports: [BootstrapRecordService, ApprovalService],
}) {}
