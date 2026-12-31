/**
 * Stackra file contract:
 * Purpose: Create a promotion.
 * Boundary: owner or store manager. The window must be half-open and non-empty.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { AccessDeniedError } from "#modules/access/errors/access-denied.error";
import { PromotionRejectedError } from "#modules/promotions/errors/promotion-rejected.error";
import type { CreatePromotionInput } from "#modules/promotions/schemas/create-promotion-input.schema";
import { CreatePromotionOutput } from "#modules/promotions/schemas/create-promotion-output.schema";
import type { PromotionRecordService } from "#modules/promotions/services/promotion-record.service";
import type { StaffMemberRecordService } from "#modules/staff/services/staff-member-record.service";

/** Create one promotion. */
export class CreatePromotionAction extends Action({
  key: "promotion.create",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly staff: StaffMemberRecordService,
    private readonly promotions: PromotionRecordService,
  ) {
    super();
  }

  /** Documents the CreatePromotionAction handle declaration in this file. */
  async handle(input: CreatePromotionInput, ctx: ActionContext): Promise<CreatePromotionOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw AccessDeniedError.create();
    const member = await this.staff.byUser(ctx.actor.id);
    if (!member || member.status !== "active") throw AccessDeniedError.create();
    if (member.role !== "owner" && member.role !== "store_manager") {
      throw AccessDeniedError.create();
    }
    if (input.startsAt >= input.endsAt) throw PromotionRejectedError.create();
    if (await this.promotions.byCode(input.code)) throw PromotionRejectedError.create();
    const promotion = await this.promotions.insert({
      code: input.code,
      name: input.name,
      discountMinor: input.discountMinor,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      active: true,
    });
    return CreatePromotionOutput.create({ promotionId: promotion.id });
  }
}
