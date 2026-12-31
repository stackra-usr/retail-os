/**
 * Stackra file contract:
 * Purpose: List published listings from active publishers.
 * Boundary: unpublished and suspended rows stay hidden.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import type { ListListingsInput } from "#modules/marketplace/schemas/list-listings-input.schema";
import { ListListingsOutput } from "#modules/marketplace/schemas/list-listings-output.schema";
import { ListingView } from "#modules/marketplace/schemas/listing-view.schema";
import type { ListingRecordService } from "#modules/marketplace/services/listing-record.service";
import type { ListingService } from "#modules/marketplace/services/listing.service";
import type { PublisherRecordService } from "#modules/publishers/services/publisher-record.service";

/** Published marketplace list. */
export class ListListingsQuery extends Query({
  key: "listing.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly listings: ListingRecordService,
    private readonly publishers: PublisherRecordService,
    private readonly catalog: ListingService,
  ) {
    super();
  }

  /** Documents the ListListingsQuery handle declaration in this file. */
  async handle(input: ListListingsInput, ctx: QueryContext): Promise<ListListingsOutput> {
    if (ctx.actor.kind !== ActorKind.User) return ListListingsOutput.create({ listings: [] });
    const shelf = input.shelf === "connector" || input.shelf === "extension" ? input.shelf : "app";
    const rows = await this.listings.find({});
    const publishers = await this.publishers.find({});
    const active = new Set(
      publishers
        .filter((publisher) => publisher.verified && !publisher.suspended)
        .map((row) => row.id),
    );
    const visible = this.catalog.visible(
      rows.map((row) => ({
        ...row,
        shelf: row.shelf === "connector" || row.shelf === "extension" ? row.shelf : "app",
        status:
          row.status === "published" || row.status === "suspended" || row.status === "review"
            ? row.status
            : "draft",
        publisherActive: active.has(row.publisherId),
      })),
      shelf,
    );
    return ListListingsOutput.create({
      listings: visible.map((row) =>
        ListingView.create({
          listingId: row.id,
          appKey: row.appKey,
          name: row.name,
          shelf: row.shelf,
          major: row.major,
          scopes: row.scopes,
        }),
      ),
    });
  }
}
