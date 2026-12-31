/**
 * Stackra file contract:
 * Purpose: Submit a listing for review.
 * Boundary: publisher owner only. Status starts at review.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { ListingRejectedError } from "#modules/marketplace/errors/listing-rejected.error";
import { joinScopes } from "#modules/marketplace/functions/join-scopes.function";
import { splitScopes } from "#modules/marketplace/functions/split-scopes.function";
import type { SubmitListingInput } from "#modules/marketplace/schemas/submit-listing-input.schema";
import { SubmitListingOutput } from "#modules/marketplace/schemas/submit-listing-output.schema";
import type { ListingRecordService } from "#modules/marketplace/services/listing-record.service";
import type { PublisherRecordService } from "#modules/publishers/services/publisher-record.service";

/** Submit one listing. */
export class SubmitListingAction extends Action({
  key: "listing.submit",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly listings: ListingRecordService,
    private readonly publishers: PublisherRecordService,
  ) {
    super();
  }

  /** Documents the SubmitListingAction handle declaration in this file. */
  async handle(input: SubmitListingInput, ctx: ActionContext): Promise<SubmitListingOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ListingRejectedError.create();
    const publisher = await this.publishers.findOne({ id: input.publisherId });
    if (!publisher || publisher.ownerUserId !== ctx.actor.id || publisher.suspended) {
      throw ListingRejectedError.create();
    }
    if (input.shelf !== "connector" && input.shelf !== "app" && input.shelf !== "extension") {
      throw ListingRejectedError.create();
    }
    const listing = await this.listings.insert({
      publisherId: input.publisherId,
      appKey: input.appKey,
      name: input.name,
      shelf: input.shelf,
      major: input.major,
      scopes: joinScopes(splitScopes(input.scopes)),
      status: "review",
    });
    return SubmitListingOutput.create({ listingId: listing.id, status: listing.status });
  }
}
