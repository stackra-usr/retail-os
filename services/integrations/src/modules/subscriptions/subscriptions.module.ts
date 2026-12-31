/**
 * Stackra file contract:
 * Purpose: Subscriptions module exports.
 * Boundary: event grant checks.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { SubscriptionService } from "#modules/subscriptions/services/subscription.service";

/** Subscriptions module. */
export class SubscriptionsModule extends Module({
  exports: [SubscriptionService],
}) {}
