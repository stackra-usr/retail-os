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
  /** Documents the StaffRole Owner declaration in this file. */
  Owner: "owner",
  /** Documents the StaffRole StoreManager declaration in this file. */
  StoreManager: "store_manager",
  /** Documents the StaffRole Cashier declaration in this file. */
  Cashier: "cashier",
  /** Documents the StaffRole Auditor declaration in this file. */
  Auditor: "auditor",
});

/** Documents the StaffRole declaration in this file. */
export type StaffRole = Enum.Value<typeof StaffRole>;
