/**
 * Stackra file contract:
 * Purpose: Redeem loyalty points from a customer account.
 * Boundary: signed-in staff. Redemption cannot exceed the balance.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { LoyaltyRejectedError } from "#modules/loyalty/errors/loyalty-rejected.error";
import type { RedeemLoyaltyInput } from "#modules/loyalty/schemas/redeem-loyalty-input.schema";
import { LoyaltyBalanceOutput } from "#modules/loyalty/schemas/loyalty-balance-output.schema";
import type { LoyaltyAccountRecordService } from "#modules/loyalty/services/loyalty-account-record.service";
import type { LoyaltyService } from "#modules/loyalty/services/loyalty.service";

/** Redeem loyalty points. */
export class RedeemLoyaltyAction extends Action({
  key: "loyalty.redeem",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly accounts: LoyaltyAccountRecordService,
    private readonly rules: LoyaltyService,
  ) {
    super();
  }

  /** Documents the RedeemLoyaltyAction handle declaration in this file. */
  async handle(input: RedeemLoyaltyInput, ctx: ActionContext): Promise<LoyaltyBalanceOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw LoyaltyRejectedError.create();
    const account = await this.accounts.byCustomer(input.customerId);
    if (!account) throw LoyaltyRejectedError.create();
    let points: number;
    try {
      points = this.rules.redeem(account.points, input.points);
    } catch {
      throw LoyaltyRejectedError.create();
    }
    await this.accounts.update({ id: account.id }, { points });
    return LoyaltyBalanceOutput.create({ accountId: account.id, points });
  }
}
