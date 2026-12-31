/**
 * Stackra file contract:
 * Purpose: Input for retrying a delivery with the same event id.
 * Boundary: event id and last HTTP status.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema, Str } from "@stackra/validation";

/** Retry one delivery. */
export class RetryDeliveryInput extends Schema {
  /** Documents the RetryDeliveryInput status declaration in this file. */
  @Int({ min: 0 })
  status!: number;

  /** Documents the RetryDeliveryInput eventId declaration in this file. */
  @Str({ max: 80 })
  eventId!: string;
}
