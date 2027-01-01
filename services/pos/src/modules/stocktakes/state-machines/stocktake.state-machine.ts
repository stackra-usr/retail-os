/**
 * Stackra file contract:
 * Purpose: Declarative lifecycle transitions for Stocktake via @stackra/state-machine.
 * Boundary: governs Stocktake.state transitions only.
 * Runtime: isomorphic
 * Governing contract: ADR 0161, ADR 0294
 */
import { StateMachine, Transition } from "@stackra/state-machine";
import { StocktakeState } from "#modules/stocktakes/enums/stocktake-state.enum";
import type { Stocktake } from "#modules/stocktakes/models/stocktake.model";

/** Governs stocktake lifecycle transitions (open -> posted). */
export class StocktakeStateMachine extends StateMachine<Stocktake>({ field: "state" }) {
  /** Post an open stocktake once counts are verified. */
  @Transition({
    from: StocktakeState.Open,
    to: StocktakeState.Posted,
  })
  post(_stocktake: Stocktake): void {
    // Transition wrapper updates Stocktake.state and records StateTransitioned.
  }
}
