/**
 * Stackra file contract:
 * Purpose: Consent module exports.
 * Boundary: grant persistence and renewed-consent rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { ConsentGrantRecordService } from "#modules/consent/services/consent-grant-record.service";
import { ConsentService } from "#modules/consent/services/consent.service";

/** Documents the ConsentModule declaration in this file. */
export class ConsentModule extends Module({
  exports: [ConsentService, ConsentGrantRecordService],
}) {}
