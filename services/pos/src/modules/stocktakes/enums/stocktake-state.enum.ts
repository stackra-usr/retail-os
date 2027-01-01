/**
 * Stackra file contract:
 * Purpose: Closed lifecycle states for a Stocktake governed by StocktakeStateMachine.
 * Boundary: enum only.
 * Runtime: isomorphic
 * Governing contract: ADR 0161, ADR 0294
 */
import { Enum } from "@stackra/contracts";

/** Lifecycle states of a store stocktake. */
export const StocktakeState = Enum.of({
  Open: "open",
  Posted: "posted",
});

/** One lifecycle state of a store stocktake. */
export type StocktakeState = Enum.Value<typeof StocktakeState>;
