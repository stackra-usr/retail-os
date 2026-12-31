/**
 * Stackra file contract:
 * Purpose: Organization module exports.
 * Boundary: persistence service only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { OrganizationRecordService } from "#modules/organizations/services/organization-record.service";

/** Documents the OrganizationsModule declaration in this file. */
export class OrganizationsModule extends Module({
  exports: [OrganizationRecordService],
}) {}
