/**
 * Stackra file contract:
 * Purpose: Publishers module exports.
 * Boundary: publisher persistence and ownership rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { PublisherRecordService } from "#modules/publishers/services/publisher-record.service";
import { PublisherService } from "#modules/publishers/services/publisher.service";

/** Documents the PublishersModule declaration in this file. */
export class PublishersModule extends Module({
  exports: [PublisherService, PublisherRecordService],
}) {}
