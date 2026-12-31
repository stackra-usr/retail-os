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
  @Str({ max: 80 })
  eventId!: string;

  @Str({ max: 64 })
  eventName = "sale.completed";

  installationId!: string;

  storeId!: string;
}
