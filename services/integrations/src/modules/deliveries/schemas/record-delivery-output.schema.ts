/**
 * Stackra file contract:
 * Purpose: Result of recording or retrying a delivery.
 * Boundary: ids and state.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Documents the RecordDeliveryOutput declaration in this file. */
export class RecordDeliveryOutput extends Schema {
  /** Documents the RecordDeliveryOutput deliveryId declaration in this file. */
  deliveryId!: string;

  /** Documents the RecordDeliveryOutput eventId declaration in this file. */
  eventId!: string;

  /** Documents the RecordDeliveryOutput state declaration in this file. */
  state!: string;
}
