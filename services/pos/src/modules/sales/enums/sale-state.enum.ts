/**
 * Stackra file contract:
 * Purpose: Closed lifecycle states for a POS Sale governed by SaleStateMachine.
 * Boundary: enum only.
 * Runtime: isomorphic
 * Governing contract: ADR 0161, ADR 0294
 */
import { Enum } from "@stackra/contracts";

/** Lifecycle states of a POS sale. */
export const SaleState = Enum.of({
  Pending: "pending",
  Finalized: "finalized",
  Refunded: "refunded",
  Voided: "voided",
});

/** One lifecycle state of a POS sale. */
export type SaleState = Enum.Value<typeof SaleState>;
