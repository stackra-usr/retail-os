/**
 * Stackra file contract:
 * Purpose: Record cash paid into or taken from an open drawer.
 * Boundary: live store grant. Cash-out cannot exceed expected cash.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { ShiftRejectedError } from "#modules/shifts/errors/shift-rejected.error";
import type { RecordDrawerCashInput } from "#modules/shifts/schemas/record-drawer-cash-input.schema";
import { RecordDrawerCashOutput } from "#modules/shifts/schemas/record-drawer-cash-output.schema";
import type { DrawerMovementRecordService } from "#modules/shifts/services/drawer-movement-record.service";
import type { ShiftRecordService } from "#modules/shifts/services/shift-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Record drawer cash. */
export class RecordDrawerCashAction extends Action({
  key: "shift.cash",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly shifts: ShiftRecordService,
    private readonly drawer: DrawerMovementRecordService,
  ) {
    super();
  }

  /** Documents the RecordDrawerCashAction handle declaration in this file. */
  async handle(input: RecordDrawerCashInput, ctx: ActionContext): Promise<RecordDrawerCashOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ShiftRejectedError.create();
    if (input.kind !== "cash_in" && input.kind !== "cash_out") throw ShiftRejectedError.create();
    const shift = await this.shifts.lockShift(input.shiftId);
    await this.access.requireStore(ctx.actor, shift.storeId);
    if (shift.state !== "open") throw ShiftRejectedError.create();
    const delta = input.kind === "cash_in" ? input.amountMinor : -input.amountMinor;
    const expectedMinor = shift.expectedMinor + delta;
    if (!Number.isSafeInteger(expectedMinor) || expectedMinor < 0) {
      throw ShiftRejectedError.create();
    }
    await this.drawer.insert({
      shiftId: shift.id,
      kind: input.kind,
      amountMinor: delta,
    });
    await this.shifts.update({ id: shift.id }, { expectedMinor });
    return RecordDrawerCashOutput.create({ shiftId: shift.id, expectedMinor });
  }
}
