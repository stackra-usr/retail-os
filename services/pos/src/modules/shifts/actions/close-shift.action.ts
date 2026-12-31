/**
 * Stackra file contract:
 * Purpose: Close a shift from counted cash, or send a large variance to review.
 * Boundary: counted cash and optional reason. Threshold comes from checkout settings.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { CheckoutConfig } from "#config/checkout.config";
import type { ReconciliationService } from "#modules/reconciliation/services/reconciliation.service";
import { ShiftRejectedError } from "#modules/shifts/errors/shift-rejected.error";
import type { CloseShiftInput } from "#modules/shifts/schemas/close-shift-input.schema";
import { CloseShiftOutput } from "#modules/shifts/schemas/close-shift-output.schema";
import type { ShiftRecordService } from "#modules/shifts/services/shift-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Close one shift. */
export class CloseShiftAction extends Action({
  key: "shift.close",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly staff: StaffMemberRecordService,
    private readonly shifts: ShiftRecordService,
    private readonly reconciliation: ReconciliationService,
    private readonly checkout: CheckoutConfig,
  ) {
    super();
  }

  /** Documents the CloseShiftAction handle declaration in this file. */
  async handle(input: CloseShiftInput, ctx: ActionContext): Promise<CloseShiftOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ShiftRejectedError.create();
    const shift = await this.shifts.lockShift(input.shiftId);
    await this.access.requireStore(ctx.actor, shift.storeId);
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active") throw ShiftRejectedError.create();
    const manager = member.role === "owner" || member.role === "store_manager";
    if (shift.cashierUserId !== ctx.actor.id && !manager) throw ShiftRejectedError.create();
    if (shift.state !== "open") throw ShiftRejectedError.create();
    const decision = this.reconciliation.close(
      shift.expectedMinor,
      input.countedMinor,
      this.checkout.varianceThreshold,
      input.reason,
    );
    if (decision === "reason_required") throw ShiftRejectedError.create();
    const state = decision === "review" ? "review" : "closed";
    await this.shifts.update({ id: shift.id }, { countedMinor: input.countedMinor, state });
    return CloseShiftOutput.create({ shiftId: shift.id, state });
  }
}
