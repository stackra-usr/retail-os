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
  /** Documents the StoreStatus Open declaration in this file. */
  Open: "open",
  /** Documents the StoreStatus Closed declaration in this file. */
  Closed: "closed",
  /** Documents the StoreStatus Suspended declaration in this file. */
  Suspended: "suspended",
});

/** Documents the StoreStatus declaration in this file. */
export type StoreStatus = Enum.Value<typeof StoreStatus>;
