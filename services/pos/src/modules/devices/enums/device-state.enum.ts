/**
 * Stackra file contract:
 * Purpose: Shared-till enrollment state.
 * Boundary: state codes only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Enum } from "@stackra/contracts";

/** Device enrollment state. */
export const DeviceState = Enum.of({
  Pending: "pending",
  Enrolled: "enrolled",
  Revoked: "revoked",
});

export type DeviceState = Enum.Value<typeof DeviceState>;
