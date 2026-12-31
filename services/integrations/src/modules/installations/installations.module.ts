/**
 * Stackra file contract:
 * Purpose: Installations module exports.
 * Boundary: installation persistence and live access rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { InstallationRecordService } from "#modules/installations/services/installation-record.service";
import { InstallationService } from "#modules/installations/services/installation.service";

/** Installations module. */
export class InstallationsModule extends Module({
  exports: [InstallationService, InstallationRecordService],
}) {}
