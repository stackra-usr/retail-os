/**
 * Stackra file contract:
 * Purpose: Accept or refuse a persisted invitation using verified recipient facts.
 * Boundary: single-use, expiring, recipient-bound. Domain email match stays in InvitationService.
 * Runtime: isomorphic
 * Governing contract: ADR 0294
 */
import { Service } from "@stackra/container";
import type { InvitationService } from "#modules/staff/services/invitation.service";

/** Invitation acceptance on trusted server facts. */
export class InvitationLifecycleService extends Service {
  constructor(private readonly invitations: InvitationService) {
    super();
  }

  /** Whether this verified recipient may consume the invitation now. */
  canAccept(
    invite: { recipient: string; expiresAt: number; status: "pending" | "used" | "revoked" },
    verifiedEmail: string,
    now: number,
  ): boolean {
    return this.invitations.canAccept(invite, verifiedEmail, now);
  }

  /** Repeated acceptance is refused once the invitation is used. */
  consume(
    invite: { recipient: string; expiresAt: number; status: "pending" | "used" | "revoked" },
    verifiedEmail: string,
    now: number,
  ): "used" {
    if (!this.canAccept(invite, verifiedEmail, now)) throw new Error("invitation_rejected");
    return "used";
  }
}
