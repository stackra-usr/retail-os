/**
 * Stackra file contract:
 * Purpose: Whether a staff member may act.
 * Boundary: status codes only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Enum } from "@stackra/contracts";

/** Staff membership status. */
export const StaffStatus = Enum.of({
  Active: "active",
  Disabled: "disabled",
});

export type StaffStatus = Enum.Value<typeof StaffStatus>;
