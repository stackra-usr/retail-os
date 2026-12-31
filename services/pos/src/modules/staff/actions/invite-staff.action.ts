/**
 * Stackra file contract:
 * Purpose: Issue a single-use expiring invitation for a verified recipient.
 * Boundary: owner-only. Token returned once; hash stored.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import { randomSecret } from "#modules/identity/functions/random-secret.function";
import { sha256Hex } from "#modules/identity/functions/sha256-hex.function";
import type { InviteStaffInput } from "#modules/staff/schemas/invite-staff-input.schema";
import { InviteStaffOutput } from "#modules/staff/schemas/invite-staff-output.schema";
import type { InvitationRecordService } from "#modules/staff/services/invitation-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Create one invitation. */
export class InviteStaffAction extends Action({
  key: "invitation.create",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly invitations: InvitationRecordService,
    private readonly staff: StaffMemberRecordService,
  ) {
    super();
  }

  /** Documents the InviteStaffAction handle declaration in this file. */
  async handle(input: InviteStaffInput, ctx: ActionContext): Promise<InviteStaffOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active" || member.role !== "owner") {
      throw AccessDeniedError.create();
    }
    const hours = Number.isSafeInteger(input.expiresInHours) ? input.expiresInHours : 0;
    if (hours < 1 || hours > 168) throw AccessDeniedError.create();
    const token = randomSecret();
    const expiresAt = new Date(Date.now() + hours * 3_600_000);
    const invitation = await this.invitations.insert({
      recipient: input.recipient,
      role: input.role,
      storeIds: input.storeIds,
      tokenHash: sha256Hex(token),
      status: "pending",
      expiresAt,
    });
    return InviteStaffOutput.create({ invitationId: invitation.id, token, expiresAt });
  }
}
