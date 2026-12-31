/**
 * Stackra file contract:
 * Purpose: Result of recording or retrying a delivery.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Recorded delivery. */
export class RecordDeliveryOutput extends Schema {
  deliveryId!: string;

  eventId!: string;

  state!: string;
}
