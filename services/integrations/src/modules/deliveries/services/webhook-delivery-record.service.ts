/**
 * Stackra file contract:
 * Purpose: Read and write webhook deliveries.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { WebhookDelivery } from "#modules/deliveries/models/webhook-delivery.model";

/** Delivery rows of the running tenant. */
export class WebhookDeliveryRecordService extends CrudService<WebhookDelivery> {
  /** Delivery for a stable event id. */
  byEventId(eventId: string): Promise<WebhookDelivery | null> {
    return this.findOne({ eventId });
  }
}
