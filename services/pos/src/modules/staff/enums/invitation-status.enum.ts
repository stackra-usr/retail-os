/**
 * Stackra file contract:
 * Purpose: Invitation lifecycle.
 * Boundary: status codes only.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Enum } from "@stackra/contracts";

/** Single-use invitation status. */
export const InvitationStatus = Enum.of({
  Pending: "pending",
  Used: "used",
  Revoked: "revoked",
});

export type InvitationStatus = Enum.Value<typeof InvitationStatus>;
