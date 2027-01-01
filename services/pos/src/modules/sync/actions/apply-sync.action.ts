/**
 * Stackra file contract:
 * Purpose: Classify and settle a device sequence through @stackra/actions DeviceSequenceStore (@stackra/outbox Postgres driver).
 * Boundary: apply settles the next sequence. Replay keeps it. A gap is refused.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import type { DeviceSequenceStore } from "@stackra/actions/contracts";
import { ActorKind } from "@stackra/contracts";
import { SyncRejectedError } from "#modules/sync/errors/sync-rejected.error";
import type { ApplySyncInput } from "#modules/sync/schemas/apply-sync-input.schema";
import { ApplySyncOutput } from "#modules/sync/schemas/apply-sync-output.schema";
import type { SyncService } from "#modules/sync/services/sync.service";

/** Apply one device sequence backed by @stackra/outbox DeviceSequenceStore and @stackra/devices. */
export class ApplySyncAction extends Action({
  key: "sync.apply",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly sequences: DeviceSequenceStore,
    private readonly rules: SyncService,
  ) {
    super();
  }

  /** Classify incoming device sequence against DeviceSequenceStore and settle on apply. */
  async handle(input: ApplySyncInput, ctx: ActionContext): Promise<ApplySyncOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw SyncRejectedError.create();
    const current = await this.sequences.last(input.deviceId);
    const lastSequence = current?.sequence ?? 0;
    let decision: "gap" | "check_replay" | "apply";
    try {
      decision = this.rules.classify(lastSequence, input.sequence);
    } catch {
      throw SyncRejectedError.create();
    }
    if (decision === "gap") throw SyncRejectedError.create();
    if (decision === "apply") {
      await this.sequences.settle(input.deviceId, input.sequence, new Date(), undefined);
      return ApplySyncOutput.create({ decision: "apply", lastSequence: input.sequence });
    }
    return ApplySyncOutput.create({ decision: "replay", lastSequence });
  }
}
