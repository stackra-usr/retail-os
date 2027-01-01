/**
 * Stackra file contract:
 * Purpose: Switch the staff member working an enrolled till after PIN verification.
 * Boundary: clears previous staff context. A revoked device cannot switch or resume.
 * Runtime: node
 * Governing contract: ADR 0361
 */
import { timingSafeEqual } from "node:crypto";
import type { StaffPinRecordService } from "#modules/devices/services/staff-pin-record.service";
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { StaffAccessLoaderService } from "#modules/stores/services/staff-access-loader.service";
import { DeviceRejectedError } from "#modules/devices/errors/device-rejected.error";
import type { SwitchStaffInput } from "#modules/devices/schemas/switch-staff-input.schema";
import { SwitchStaffOutput } from "#modules/devices/schemas/switch-staff-output.schema";
import type { DeviceRecordService } from "#modules/devices/services/device-record.service";
import type { TillAccessService } from "#modules/devices/services/till-access.service";
import type { TillSessionRecordService } from "#modules/devices/services/till-session-record.service";
import { sha256Hex } from "#modules/identity/functions/sha256-hex.function";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Explicit staff switch on a shared till. */
export class SwitchStaffAction extends Action({
  key: "device.switch",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly access: StaffAccessLoaderService,
    private readonly tills: TillAccessService,
    private readonly devices: DeviceRecordService,
    private readonly sessions: TillSessionRecordService,
    private readonly staff: StaffMemberRecordService,
    private readonly pins: StaffPinRecordService,
  ) {
    super();
  }

  /** Documents the SwitchStaffAction handle declaration in this file. */
  async handle(input: SwitchStaffInput, ctx: ActionContext): Promise<SwitchStaffOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw DeviceRejectedError.create();
    const device = await this.devices.findOneOrFail({ id: input.deviceId });
    if (device.secretHash !== sha256Hex(input.secret) || device.state !== "enrolled") {
      throw DeviceRejectedError.create();
    }
    const member = await this.staff.byUser(input.staffUserId);
    if (!member || member.status !== "active") throw DeviceRejectedError.create();
    const decision = await this.access.decide({ ...ctx.actor, id: member.userId }, device.storeId);
    if (!decision.allowed || !/^\d{4,8}$/.test(input.pin)) throw DeviceRejectedError.create();
    const enrolled = await this.pins.byUser(member.userId);
    const candidate = sha256Hex(`${member.userId}:${input.pin}`);
    if (
      !enrolled ||
      !/^[a-f0-9]{64}$/.test(enrolled.pinHash) ||
      !timingSafeEqual(Buffer.from(enrolled.pinHash), Buffer.from(candidate))
    ) {
      throw DeviceRejectedError.create();
    }
    const session = await this.sessions.lockByDevice(device.id);
    const switched = this.tills.switchTo({
      signedIn: true,
      accessAllowed: decision.allowed,
      pinVerified: true,
      store: device.storeId,
      device: {
        store: device.storeId,
        state: "enrolled",
      },
      session: {
        staffUserId: session.staffUserId,
        locked: session.locked,
        lastActivityAt: session.lastActivityAt.getTime(),
      },
      idleMinutes: 15,
      now: Date.now(),
      nextStaff: input.staffUserId,
    });
    if (!switched) throw DeviceRejectedError.create();
    await this.sessions.update(
      { id: session.id },
      { staffUserId: switched.staffUserId, locked: false, lastActivityAt: new Date() },
    );
    return SwitchStaffOutput.create({
      deviceId: device.id,
      staffUserId: switched.staffUserId,
      locked: false,
    });
  }
}
