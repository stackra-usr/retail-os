/**
 * Stackra file contract:
 * Purpose: Declarative lifecycle transitions for PurchaseOrder via @stackra/state-machine.
 * Boundary: governs PurchaseOrder.state transitions only.
 * Runtime: isomorphic
 * Governing contract: ADR 0161, ADR 0294
 */
import { StateMachine, Transition } from "@stackra/state-machine";
import { PurchaseOrderState } from "#modules/purchasing/enums/purchase-order-state.enum";
import type { PurchaseOrder } from "#modules/purchasing/models/purchase-order.model";

/** Governs purchase order lifecycle transitions (open -> closed). */
export class PurchaseOrderStateMachine extends StateMachine<PurchaseOrder>({ field: "state" }) {
  /** Close a purchase order once fully received. */
  @Transition({
    from: PurchaseOrderState.Open,
    to: PurchaseOrderState.Closed,
  })
  close(_order: PurchaseOrder): void {
    // Transition wrapper updates PurchaseOrder.state and records StateTransitioned.
  }
}
