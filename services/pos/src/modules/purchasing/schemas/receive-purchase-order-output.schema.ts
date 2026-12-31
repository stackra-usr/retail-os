/**
 * Stackra file contract:
 * Purpose: Result of receiving a purchase delivery.
 * Boundary: remaining units.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Int, Schema } from "@stackra/validation";

/** Documents the ReceivePurchaseOrderOutput declaration in this file. */
export class ReceivePurchaseOrderOutput extends Schema {
  /** Documents the ReceivePurchaseOrderOutput remaining declaration in this file. */
  @Int({ min: 0 })
  remaining!: number;

  /** Documents the ReceivePurchaseOrderOutput orderId declaration in this file. */
  orderId!: string;
}
