/**
 * Stackra file contract:
 * Purpose: Deliveries module exports.
 * Boundary: delivery persistence and retry classification.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Module } from "@stackra/container";
import { DeliveryService } from "#modules/deliveries/services/delivery.service";
import { WebhookDeliveryRecordService } from "#modules/deliveries/services/webhook-delivery-record.service";

/** Documents the DeliveriesModule declaration in this file. */
export class DeliveriesModule extends Module({
  exports: [DeliveryService, WebhookDeliveryRecordService],
}) {}
