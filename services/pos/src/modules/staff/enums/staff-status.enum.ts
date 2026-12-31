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
  /** Documents the StaffStatus Active declaration in this file. */
  Active: "active",
  /** Documents the StaffStatus Disabled declaration in this file. */
  Disabled: "disabled",
});

/** Documents the StaffStatus declaration in this file. */
export type StaffStatus = Enum.Value<typeof StaffStatus>;
