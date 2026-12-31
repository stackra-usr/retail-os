/**
 * Stackra file contract:
 * Purpose: Enrol a staff PIN on a till after individual sign-in.
 * Boundary: PIN digits only. The PIN is stored as a hash bound to the signed-in user.
 * Runtime: node
 * Governing contract: ADR 0361
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { DeviceRejectedError } from "#modules/devices/errors/device-rejected.error";
import type { DeviceRecordService } from "#modules/devices/services/device-record.service";
import type { StaffPinRecordService } from "#modules/devices/services/staff-pin-record.service";
import { sha256Hex } from "#modules/identity/functions/sha256-hex.function";
import type { EnrollPinInput } from "#modules/devices/schemas/enroll-pin-input.schema";
import { EnrollPinOutput } from "#modules/devices/schemas/enroll-pin-output.schema";

/** Enrol a PIN for the signed-in staff member. */
export class EnrollPinAction extends Action({
  key: "device.enroll_pin",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly devices: DeviceRecordService,
    private readonly pins: StaffPinRecordService,
  ) {
    super();
  }

  /** Documents the EnrollPinAction handle declaration in this file. */
  async handle(input: EnrollPinInput, ctx: ActionContext): Promise<EnrollPinOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw DeviceRejectedError.create();
    const device = await this.devices.findOneOrFail({ id: input.deviceId });
    if (device.state !== "enrolled" || device.secretHash !== sha256Hex(input.secret)) {
      throw DeviceRejectedError.create();
    }
    if (!/^\d{4,8}$/.test(input.pin)) throw DeviceRejectedError.create();
    const pinHash = sha256Hex(`${ctx.actor.id}:${input.pin}`);
    const existing = await this.pins.byUser(ctx.actor.id);
    if (existing) await this.pins.update({ id: existing.id }, { pinHash });
    else await this.pins.insert({ userId: ctx.actor.id, pinHash });
    return EnrollPinOutput.create({ deviceId: device.id, enrolled: true });
  }
}
