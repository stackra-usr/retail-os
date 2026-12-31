/**
 * Stackra file contract:
 * Purpose: Revoke a till so it cannot resume.
 * Boundary: owner or manager with live store access.
 * Runtime: node
 * Governing contract: ADR 0361
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import { DeviceRejectedError } from "#modules/devices/errors/device-rejected.error";
import type { DeviceIdInput } from "#modules/devices/schemas/device-id-input.schema";
import { DeviceStateOutput } from "#modules/devices/schemas/device-state-output.schema";
import type { DeviceRecordService } from "#modules/devices/services/device-record.service";
import type { TillSessionRecordService } from "#modules/devices/services/till-session-record.service";

/** Revoke one till. */
export class RevokeDeviceAction extends Action({
  key: "device.revoke",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly devices: DeviceRecordService,
    private readonly sessions: TillSessionRecordService,
  ) {
    super();
  }

  /** Documents the RevokeDeviceAction handle declaration in this file. */
  async handle(input: DeviceIdInput, ctx: ActionContext): Promise<DeviceStateOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw DeviceRejectedError.create();
    const device = await this.devices.lock({ id: input.deviceId });
    await this.access.requireStore(ctx.actor, device.storeId);
    await this.devices.update({ id: device.id }, { state: "revoked" });
    const session = await this.sessions.findOne({ deviceId: device.id });
    if (session) {
      await this.sessions.update(
        { id: session.id },
        { staffUserId: "", locked: true, lastActivityAt: new Date() },
      );
    }
    return DeviceStateOutput.create({ deviceId: device.id, state: "revoked", locked: true });
  }
}
