/**
 * Stackra file contract:
 * Purpose: Loyalty module exports.
 * Boundary: loyalty persistence and redemption rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { LoyaltyAccountRecordService } from "#modules/loyalty/services/loyalty-account-record.service";
import { LoyaltyService } from "#modules/loyalty/services/loyalty.service";

/** Documents the LoyaltyModule declaration in this file. */
export class LoyaltyModule extends Module({
  exports: [LoyaltyService, LoyaltyAccountRecordService],
}) {}
