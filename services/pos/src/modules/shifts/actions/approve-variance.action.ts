/**
 * Stackra file contract:
 * Purpose: Let a second approver close a shift held for drawer variance.
 * Boundary: approver comes from the call. The cashier cannot approve their own variance.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import type { ApprovalService } from "#modules/audit/services/approval.service";
import { ShiftRejectedError } from "#modules/shifts/errors/shift-rejected.error";
import type { ApproveVarianceInput } from "#modules/shifts/schemas/approve-variance-input.schema";
import { CloseShiftOutput } from "#modules/shifts/schemas/close-shift-output.schema";
import type { ShiftRecordService } from "#modules/shifts/services/shift-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Approve a reviewed shift. */
export class ApproveVarianceAction extends Action({
  key: "shift.approve",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly staff: StaffMemberRecordService,
    private readonly shifts: ShiftRecordService,
    private readonly approval: ApprovalService,
  ) {
    super();
  }

  /** Documents the ApproveVarianceAction handle declaration in this file. */
  async handle(input: ApproveVarianceInput, ctx: ActionContext): Promise<CloseShiftOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ShiftRejectedError.create();
    const shift = await this.shifts.lockShift(input.shiftId);
    await this.access.requireStore(ctx.actor, shift.storeId);
    const member = await this.staff.byUser(ctx.actor.id);
    const authorized =
      !!member &&
      member.status === "active" &&
      (member.role === "owner" || member.role === "store_manager");
    if (
      !this.approval.canApprove(shift.cashierUserId, ctx.actor.id, authorized, true) ||
      shift.state !== "review"
    ) {
      throw ShiftRejectedError.create();
    }
    await this.shifts.update({ id: shift.id }, { state: "closed" });
    return CloseShiftOutput.create({ shiftId: shift.id, state: "closed" });
  }
}
