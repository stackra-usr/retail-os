/**
 * Stackra file contract:
 * Purpose: Open a cashier shift with a drawer float.
 * Boundary: live store grant and enrolled till. One open shift per device.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { DeviceRecordService } from "#modules/devices/services/device-record.service";
import type { TillSessionRecordService } from "#modules/devices/services/till-session-record.service";
import { ShiftRejectedError } from "#modules/shifts/errors/shift-rejected.error";
import type { OpenShiftInput } from "#modules/shifts/schemas/open-shift-input.schema";
import { OpenShiftOutput } from "#modules/shifts/schemas/open-shift-output.schema";
import type { DrawerMovementRecordService } from "#modules/shifts/services/drawer-movement-record.service";
import type { ShiftRecordService } from "#modules/shifts/services/shift-record.service";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";

/** Open one shift. */
export class OpenShiftAction extends Action({
  key: "shift.open",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly devices: DeviceRecordService,
    private readonly sessions: TillSessionRecordService,
    private readonly shifts: ShiftRecordService,
    private readonly drawer: DrawerMovementRecordService,
  ) {
    super();
  }

  /** Documents the OpenShiftAction handle declaration in this file. */
  async handle(input: OpenShiftInput, ctx: ActionContext): Promise<OpenShiftOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ShiftRejectedError.create();
    await this.access.requireStore(ctx.actor, input.storeId);
    const device = await this.devices.findOne({ id: input.deviceId });
    if (!device || device.state !== "enrolled" || device.storeId !== input.storeId) {
      throw ShiftRejectedError.create();
    }
    const session = await this.sessions.findOne({ deviceId: device.id });
    if (!session || session.locked || session.staffUserId !== ctx.actor.id) {
      throw ShiftRejectedError.create();
    }
    const existing = await this.shifts.openForDevice(device.id);
    if (existing) throw ShiftRejectedError.create();
    const shift = await this.shifts.insert({
      storeId: input.storeId,
      deviceId: input.deviceId,
      cashierUserId: ctx.actor.id,
      floatMinor: input.floatMinor,
      expectedMinor: input.floatMinor,
      countedMinor: null,
      state: "open",
    });
    await this.drawer.insert({
      shiftId: shift.id,
      kind: "float",
      amountMinor: input.floatMinor,
    });
    return OpenShiftOutput.create({ shiftId: shift.id, state: shift.state });
  }
}
