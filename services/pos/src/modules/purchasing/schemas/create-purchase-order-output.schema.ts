/**
 * Stackra file contract:
 * Purpose: Result of creating a purchase order.
 * Boundary: ids only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Schema } from "@stackra/validation";

/** Created purchase order. */
export class CreatePurchaseOrderOutput extends Schema {
  /** Documents the CreatePurchaseOrderOutput orderId declaration in this file. */
  orderId!: string;
}
