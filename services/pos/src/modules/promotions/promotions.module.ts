/**
 * Stackra file contract:
 * Purpose: Promotions module exports.
 * Boundary: promotion persistence and window rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { PromotionRecordService } from "#modules/promotions/services/promotion-record.service";
import { PromotionService } from "#modules/promotions/services/promotion.service";

/** Documents the PromotionsModule declaration in this file. */
export class PromotionsModule extends Module({
  exports: [PromotionService, PromotionRecordService],
}) {}
