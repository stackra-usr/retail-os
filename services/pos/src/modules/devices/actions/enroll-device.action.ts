/**
 * Stackra file contract:
 * Purpose: Enroll a shared till after individual sign-in and store selection.
 * Boundary: device secret returned once for device secret storage.
 * Runtime: node
 * Governing contract: ADR 0361
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import { DeviceRejectedError } from "#modules/devices/errors/device-rejected.error";
import type { EnrollDeviceInput } from "#modules/devices/schemas/enroll-device-input.schema";
import { EnrollDeviceOutput } from "#modules/devices/schemas/enroll-device-output.schema";
import type { DeviceRecordService } from "#modules/devices/services/device-record.service";
import type { TillAccessService } from "#modules/devices/services/till-access.service";
import type { TillSessionRecordService } from "#modules/devices/services/till-session-record.service";
import { randomSecret } from "#modules/identity/functions/random-secret.function";
import { sha256Hex } from "#modules/identity/functions/sha256-hex.function";

/** Enroll one till. */
export class EnrollDeviceAction extends Action({
  key: "device.enroll",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly tills: TillAccessService,
    private readonly devices: DeviceRecordService,
    private readonly sessions: TillSessionRecordService,
  ) {
    super();
  }

  /** Documents the EnrollDeviceAction handle declaration in this file. */
  async handle(input: EnrollDeviceInput, ctx: ActionContext): Promise<EnrollDeviceOutput> {
    const decision = await this.access.decide(ctx.actor, input.storeId);
    if (
      !this.tills.canEnroll({
        signedIn: ctx.actor.kind === ActorKind.User,
        accessAllowed: decision.allowed,
        store: input.storeId,
        device: { store: input.storeId, state: "pending" },
      })
    ) {
      throw DeviceRejectedError.create();
    }
    const secret = randomSecret();
    const device = await this.devices.insert({
      storeId: input.storeId,
      name: input.name,
      secretHash: sha256Hex(secret),
      state: "enrolled",
    });
    await this.sessions.insert({
      deviceId: device.id,
      staffUserId: "",
      locked: true,
      lastActivityAt: new Date(),
    });
    return EnrollDeviceOutput.create({ deviceId: device.id, secret });
  }
}
