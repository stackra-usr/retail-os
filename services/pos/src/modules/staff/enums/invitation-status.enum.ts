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
  /** Documents the InvitationStatus Pending declaration in this file. */
  Pending: "pending",
  /** Documents the InvitationStatus Used declaration in this file. */
  Used: "used",
  /** Documents the InvitationStatus Revoked declaration in this file. */
  Revoked: "revoked",
});

/** Documents the InvitationStatus declaration in this file. */
export type InvitationStatus = Enum.Value<typeof InvitationStatus>;
