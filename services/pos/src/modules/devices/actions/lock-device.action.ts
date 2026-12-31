/**
 * Stackra file contract:
 * Purpose: Lock a till and clear the previous staff context.
 * Boundary: enrolled device only.
 * Runtime: node
 * Governing contract: ADR 0361
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { DeviceRejectedError } from "#modules/devices/errors/device-rejected.error";
import type { DeviceIdInput } from "#modules/devices/schemas/device-id-input.schema";
import { DeviceStateOutput } from "#modules/devices/schemas/device-state-output.schema";
import type { DeviceRecordService } from "#modules/devices/services/device-record.service";
import type { TillSessionRecordService } from "#modules/devices/services/till-session-record.service";

/** Idle or explicit lock. */
export class LockDeviceAction extends Action({
  key: "device.lock",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly devices: DeviceRecordService,
    private readonly sessions: TillSessionRecordService,
  ) {
    super();
  }

  /** Documents the LockDeviceAction handle declaration in this file. */
  async handle(input: DeviceIdInput, ctx: ActionContext): Promise<DeviceStateOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw DeviceRejectedError.create();
    const device = await this.devices.findOneOrFail({ id: input.deviceId });
    if (device.state !== "enrolled") throw DeviceRejectedError.create();
    const session = await this.sessions.lockByDevice(device.id);
    await this.sessions.update(
      { id: session.id },
      { staffUserId: "", locked: true, lastActivityAt: new Date() },
    );
    return DeviceStateOutput.create({ deviceId: device.id, state: device.state, locked: true });
  }
}
