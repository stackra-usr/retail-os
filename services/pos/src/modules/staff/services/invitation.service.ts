/**
 * Stackra file contract:
 * Purpose: Check the recipient and validity of a server-issued invitation before consuming it atomically.
 * Boundary: deterministic domain rules on trusted server facts. No persistence or transport.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";

/** Documents the InvitationService declaration in this file. */
export class InvitationService extends Service {
  /** Documents the InvitationService canAccept declaration in this file. */
  canAccept(
    invite: { recipient: string; expiresAt: number; status: "pending" | "used" | "revoked" },
    verifiedEmail: string,
    now: number,
  ): boolean {
    return (
      !!verifiedEmail &&
      invite.status === "pending" &&
      invite.recipient === verifiedEmail &&
      Number.isSafeInteger(now) &&
      Number.isSafeInteger(invite.expiresAt) &&
      now < invite.expiresAt
    );
  }
}
