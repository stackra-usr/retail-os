/**
 * Stackra file contract:
 * Purpose: Pricing module exports.
 * Boundary: discount arithmetic and price-list resolution.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { PricingService } from "#modules/pricing/services/pricing.service";

/** Exports PricingService backed by @stackra/money and @stackra/pricing. */
export class PricingModule extends Module({
  exports: [PricingService],
}) {}
