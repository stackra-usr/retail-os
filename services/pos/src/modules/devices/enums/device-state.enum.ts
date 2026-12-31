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
  /** Documents the DeviceState Pending declaration in this file. */
  Pending: "pending",
  /** Documents the DeviceState Enrolled declaration in this file. */
  Enrolled: "enrolled",
  /** Documents the DeviceState Revoked declaration in this file. */
  Revoked: "revoked",
});

/** Documents the DeviceState declaration in this file. */
export type DeviceState = Enum.Value<typeof DeviceState>;
