/**
 * Stackra file contract:
 * Purpose: Input for recording a sale.completed delivery.
 * Boundary: ids only. No sale payload.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema, Str } from "@stackra/validation";

/** Record one delivery. */
export class RecordDeliveryInput extends Schema {
  /** Documents the RecordDeliveryInput eventId declaration in this file. */
  @Str({ max: 80 })
  eventId!: string;

  /** Documents the RecordDeliveryInput eventName declaration in this file. */
  @Str({ max: 64 })
  eventName = "sale.completed";

  /** Documents the RecordDeliveryInput installationId declaration in this file. */
  installationId!: string;

  /** Documents the RecordDeliveryInput storeId declaration in this file. */
  storeId!: string;
}
