/**
 * Stackra file contract:
 * Purpose: Reporting module exports.
 * Boundary: net sales arithmetic.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { ReportingService } from "#modules/reporting/services/reporting.service";

/** Documents the ReportingModule declaration in this file. */
export class ReportingModule extends Module({
  exports: [ReportingService],
}) {}
