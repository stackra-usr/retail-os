/**
 * Stackra file contract:
 * Purpose: Input for receiving a purchase delivery.
 * Boundary: order id and positive quantity.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { Int, Schema } from "@stackra/validation";

/** Receive one delivery. */
export class ReceivePurchaseOrderInput extends Schema {
  /** Documents the ReceivePurchaseOrderInput quantity declaration in this file. */
  @Int({ min: 1 })
  quantity!: number;

  /** Documents the ReceivePurchaseOrderInput orderId declaration in this file. */
  orderId!: PublicId<"por">;
}
