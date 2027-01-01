/**
 * Stackra file contract:
 * Purpose: Closed lifecycle states for a PurchaseOrder governed by PurchaseOrderStateMachine.
 * Boundary: enum only.
 * Runtime: isomorphic
 * Governing contract: ADR 0161, ADR 0294
 */
import { Enum } from "@stackra/contracts";

/** Lifecycle states of a supplier purchase order. */
export const PurchaseOrderState = Enum.of({
  Open: "open",
  Closed: "closed",
});

/** One lifecycle state of a supplier purchase order. */
export type PurchaseOrderState = Enum.Value<typeof PurchaseOrderState>;
