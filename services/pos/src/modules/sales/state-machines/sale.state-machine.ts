/**
 * Stackra file contract:
 * Purpose: Declarative lifecycle transitions for Sale via @stackra/state-machine.
 * Boundary: governs Sale.state transitions only.
 * Runtime: isomorphic
 * Governing contract: ADR 0161, ADR 0294
 */
import { StateMachine, Transition } from "@stackra/state-machine";
import { SaleState } from "#modules/sales/enums/sale-state.enum";
import type { Sale } from "#modules/sales/models/sale.model";

/** Governs POS sale lifecycle transitions (pending -> finalized/voided, finalized -> refunded). */
export class SaleStateMachine extends StateMachine<Sale>({ field: "state" }) {
  /** Mark a pending sale as finalized. */
  @Transition({
    from: SaleState.Pending,
    to: SaleState.Finalized,
  })
  finalize(_sale: Sale): void {
    // Transition wrapper updates Sale.state and records StateTransitioned.
  }

  /** Void a pending sale before completion. */
  @Transition({
    from: SaleState.Pending,
    to: SaleState.Voided,
  })
  void(_sale: Sale): void {
    // Transition wrapper updates Sale.state and records StateTransitioned.
  }

  /** Mark a finalized sale as refunded. */
  @Transition({
    from: SaleState.Finalized,
    to: SaleState.Refunded,
  })
  refund(_sale: Sale): void {
    // Transition wrapper updates Sale.state and records StateTransitioned.
  }
}
