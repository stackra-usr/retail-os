/**
 * Stackra file contract:
 * Purpose: One committed sale outbox event as lists read it.
 * Boundary: ids and event name only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** One sale outbox row. */
export class SaleOutboxView extends Schema {
  /** Documents the SaleOutboxView eventId declaration in this file. */
  eventId!: string;

  /** Documents the SaleOutboxView eventName declaration in this file. */
  eventName!: string;

  /** Documents the SaleOutboxView saleId declaration in this file. */
  saleId!: string;

  /** Documents the SaleOutboxView storeId declaration in this file. */
  storeId!: string;
}
