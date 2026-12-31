/**
 * Stackra file contract:
 * Purpose: Operating status of a store.
 * Boundary: status codes only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Enum } from "@stackra/contracts";

/** Store operating status. */
export const StoreStatus = Enum.of({
  Open: "open",
  Closed: "closed",
  Suspended: "suspended",
});

export type StoreStatus = Enum.Value<typeof StoreStatus>;
