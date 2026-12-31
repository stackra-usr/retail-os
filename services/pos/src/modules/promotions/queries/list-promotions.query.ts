/**
 * Stackra file contract:
 * Purpose: List promotions and whether each is active now.
 * Boundary: signed-in staff.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { PromotionRejectedError } from "#modules/promotions/errors/promotion-rejected.error";
import type { ListPromotionsInput } from "#modules/promotions/schemas/list-promotions-input.schema";
import { ListPromotionsOutput } from "#modules/promotions/schemas/list-promotions-output.schema";
import { PromotionView } from "#modules/promotions/schemas/promotion-view.schema";
import type { PromotionRecordService } from "#modules/promotions/services/promotion-record.service";
import type { PromotionService } from "#modules/promotions/services/promotion.service";

/** Authenticated promotion list. */
export class ListPromotionsQuery extends Query({
  key: "promotion.list",
  actors: [ActorKind.User],
}) {
  constructor(
    private readonly promotions: PromotionRecordService,
    private readonly rules: PromotionService,
  ) {
    super();
  }

  /** Documents the ListPromotionsQuery handle declaration in this file. */
  async handle(_input: ListPromotionsInput, ctx: QueryContext): Promise<ListPromotionsOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw PromotionRejectedError.create();
    const now = Date.now();
    const rows = await this.promotions.find({});
    return ListPromotionsOutput.create({
      promotions: rows.map((row) =>
        PromotionView.create({
          promotionId: row.id,
          code: row.code,
          name: row.name,
          discountMinor: row.discountMinor,
          activeNow: row.active && this.rules.active(row.startsAt, row.endsAt, now),
        }),
      ),
    });
  }
}
