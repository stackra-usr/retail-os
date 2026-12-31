/**
 * Stackra file contract:
 * Purpose: Marketplace module exports.
 * Boundary: listing persistence and visibility rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { ListingRecordService } from "#modules/marketplace/services/listing-record.service";
import { ListingService } from "#modules/marketplace/services/listing.service";

/** Documents the MarketplaceModule declaration in this file. */
export class MarketplaceModule extends Module({
  exports: [ListingService, ListingRecordService],
}) {}
