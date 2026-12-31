/**
 * Stackra file contract:
 * Purpose: Staff roles for store-scoped grants.
 * Boundary: role codes only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Enum } from "@stackra/contracts";

/** Initial retail staff roles. */
export const StaffRole = Enum.of({
  Owner: "owner",
  StoreManager: "store_manager",
  Cashier: "cashier",
  Auditor: "auditor",
});

export type StaffRole = Enum.Value<typeof StaffRole>;
