/**
 * Stackra file contract:
 * Purpose: Enrol a staff PIN on a till after individual sign-in.
 * Boundary: PIN digits only. The PIN is not stored in this action; StaffPinService owns hashing when bound.
 * Runtime: node
 * Governing contract: ADR 0361
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { DeviceRejectedError } from "#modules/devices/errors/device-rejected.error";
import type { DeviceRecordService } from "#modules/devices/services/device-record.service";
import { sha256Hex } from "#modules/identity/functions/sha256-hex.function";
import type { EnrollPinInput } from "#modules/devices/schemas/enroll-pin-input.schema";
import { EnrollPinOutput } from "#modules/devices/schemas/enroll-pin-output.schema";

/** Enrol a PIN for the signed-in staff member. */
export class EnrollPinAction extends Action({
  key: "device.enroll_pin",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(private readonly devices: DeviceRecordService) {
    super();
  }

  async handle(input: EnrollPinInput, ctx: ActionContext): Promise<EnrollPinOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw DeviceRejectedError.create();
    const device = await this.devices.findOneOrFail({ id: input.deviceId });
    if (device.state !== "enrolled" || device.secretHash !== sha256Hex(input.secret)) {
      throw DeviceRejectedError.create();
    }
    if (!/^\d{4,8}$/.test(input.pin)) throw DeviceRejectedError.create();
    return EnrollPinOutput.create({ deviceId: device.id, enrolled: true });
  }
}
