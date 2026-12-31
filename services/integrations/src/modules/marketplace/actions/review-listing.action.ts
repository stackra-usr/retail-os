/**
 * Stackra file contract:
 * Purpose: Publish or suspend a reviewed listing.
 * Boundary: reviewer comes from the call. A publisher cannot review their own listing.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind, AssuranceLevel } from "@stackra/contracts";
import { ListingRejectedError } from "#modules/marketplace/errors/listing-rejected.error";
import type { ReviewListingInput } from "#modules/marketplace/schemas/review-listing-input.schema";
import { SubmitListingOutput } from "#modules/marketplace/schemas/submit-listing-output.schema";
import type { ListingRecordService } from "#modules/marketplace/services/listing-record.service";
import type { PublisherRecordService } from "#modules/publishers/services/publisher-record.service";

/** Review one listing. */
export class ReviewListingAction extends Action({
  key: "listing.review",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
  stepUp: AssuranceLevel.Aal2,
}) {
  constructor(
    private readonly listings: ListingRecordService,
    private readonly publishers: PublisherRecordService,
  ) {
    super();
  }

  /** Documents the ReviewListingAction handle declaration in this file. */
  async handle(input: ReviewListingInput, ctx: ActionContext): Promise<SubmitListingOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw ListingRejectedError.create();
    if (input.status !== "published" && input.status !== "suspended") {
      throw ListingRejectedError.create();
    }
    const listing = await this.listings.findOne({ id: input.listingId });
    if (!listing) throw ListingRejectedError.create();
    const publisher = await this.publishers.findOne({ id: listing.publisherId });
    if (!publisher || publisher.ownerUserId === ctx.actor.id) throw ListingRejectedError.create();
    await this.listings.update({ id: listing.id }, { status: input.status });
    return SubmitListingOutput.create({ listingId: listing.id, status: input.status });
  }
}
