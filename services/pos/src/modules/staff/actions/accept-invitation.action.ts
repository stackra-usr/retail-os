/**
 * Stackra file contract:
 * Purpose: Accept a single-use invitation for the verified recipient.
 * Boundary: locks the invitation row. Repeated acceptance is refused.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { StoreGrantRecordService } from "#modules/access/services/store-grant-record.service";
import { sha256Hex } from "#modules/identity/functions/sha256-hex.function";
import { InvitationRejectedError } from "#modules/staff/errors/invitation-rejected.error";
import type { AcceptInvitationInput } from "#modules/staff/schemas/accept-invitation-input.schema";
import { AcceptInvitationOutput } from "#modules/staff/schemas/accept-invitation-output.schema";
import type { InvitationLifecycleService } from "#modules/staff/services/invitation-lifecycle.service";
import type { InvitationRecordService } from "#modules/staff/services/invitation-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Consume one invitation and persist staff plus grants. */
export class AcceptInvitationAction extends Action({
  key: "invitation.accept",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly invitations: InvitationRecordService,
    private readonly lifecycle: InvitationLifecycleService,
    private readonly staff: StaffMemberRecordService,
    private readonly grants: StoreGrantRecordService,
  ) {
    super();
  }

  /** Documents the AcceptInvitationAction handle declaration in this file. */
  async handle(input: AcceptInvitationInput, ctx: ActionContext): Promise<AcceptInvitationOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw InvitationRejectedError.create();
    const invitation = await this.invitations.lockByTokenHash(sha256Hex(input.token));
    const status =
      invitation.status === "used" || invitation.status === "revoked"
        ? invitation.status
        : "pending";
    if (
      !this.lifecycle.canAccept(
        {
          recipient: invitation.recipient,
          expiresAt: invitation.expiresAt.getTime(),
          status,
        },
        input.email,
        Date.now(),
      )
    ) {
      throw InvitationRejectedError.create();
    }
    await this.invitations.update({ id: invitation.id }, { status: "used" });
    const staff = await this.staff.insert({
      userId: ctx.actor.id,
      issuer: input.issuer,
      subject: input.subject,
      email: input.email,
      role: invitation.role,
      status: "active",
    });
    const stores = invitation.role === "owner" ? [""] : invitation.storeIds;
    for (const storeId of stores) {
      await this.grants.insert({
        userId: ctx.actor.id,
        storeId,
        role: invitation.role,
        active: true,
      });
    }
    return AcceptInvitationOutput.create({ staffId: staff.id, role: staff.role });
  }
}
