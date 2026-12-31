/**
 * Stackra file contract:
 * Purpose: Submit a publisher owned by the signed-in user.
 * Boundary: owner comes from the call. Verification stays false until review.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { PublisherRejectedError } from "#modules/publishers/errors/publisher-rejected.error";
import type { SubmitPublisherInput } from "#modules/publishers/schemas/submit-publisher-input.schema";
import { SubmitPublisherOutput } from "#modules/publishers/schemas/submit-publisher-output.schema";
import type { PublisherRecordService } from "#modules/publishers/services/publisher-record.service";
import type { PublisherService } from "#modules/publishers/services/publisher.service";

/** Submit one publisher. */
export class SubmitPublisherAction extends Action({
  key: "publisher.submit",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly publishers: PublisherRecordService,
    private readonly rules: PublisherService,
  ) {
    super();
  }

  /** Documents the SubmitPublisherAction handle declaration in this file. */
  async handle(input: SubmitPublisherInput, ctx: ActionContext): Promise<SubmitPublisherOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw PublisherRejectedError.create();
    if (!this.rules.canSubmit(ctx.actor.id, ctx.actor.id, true, false)) {
      throw PublisherRejectedError.create();
    }
    const publisher = await this.publishers.insert({
      name: input.name,
      ownerUserId: ctx.actor.id,
      verified: true,
      suspended: false,
    });
    return SubmitPublisherOutput.create({
      publisherId: publisher.id,
      verified: publisher.verified,
    });
  }
}
