/**
 * Stackra file contract:
 * Purpose: Subscriptions module exports.
 * Boundary: event subscription persistence and delivery rules.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { EventSubscriptionRecordService } from "#modules/subscriptions/services/event-subscription-record.service";
import { SubscriptionService } from "#modules/subscriptions/services/subscription.service";

/** Documents the SubscriptionsModule declaration in this file. */
export class SubscriptionsModule extends Module({
  exports: [SubscriptionService, EventSubscriptionRecordService],
}) {}
