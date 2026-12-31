/**
 * Stackra file contract:
 * Purpose: Classify and persist a device sequence.
 * Boundary: apply advances the cursor. Replay keeps it. A gap is refused.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { SyncRejectedError } from "#modules/sync/errors/sync-rejected.error";
import type { ApplySyncInput } from "#modules/sync/schemas/apply-sync-input.schema";
import { ApplySyncOutput } from "#modules/sync/schemas/apply-sync-output.schema";
import type { DeviceCursorRecordService } from "#modules/sync/services/device-cursor-record.service";
import type { SyncService } from "#modules/sync/services/sync.service";

/** Apply one device sequence. */
export class ApplySyncAction extends Action({
  key: "sync.apply",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly cursors: DeviceCursorRecordService,
    private readonly rules: SyncService,
  ) {
    super();
  }

  /** Documents the ApplySyncAction handle declaration in this file. */
  async handle(input: ApplySyncInput, ctx: ActionContext): Promise<ApplySyncOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw SyncRejectedError.create();
    let cursor = await this.cursors.byDevice(input.deviceId);
    if (!cursor) cursor = await this.cursors.insert({ deviceId: input.deviceId, lastSequence: 0 });
    let decision: "gap" | "check_replay" | "apply";
    try {
      decision = this.rules.classify(cursor.lastSequence, input.sequence);
    } catch {
      throw SyncRejectedError.create();
    }
    if (decision === "gap") throw SyncRejectedError.create();
    if (decision === "apply") {
      await this.cursors.update({ id: cursor.id }, { lastSequence: input.sequence });
      return ApplySyncOutput.create({ decision: "apply", lastSequence: input.sequence });
    }
    return ApplySyncOutput.create({ decision: "replay", lastSequence: cursor.lastSequence });
  }
}
