/**
 * Stackra file contract:
 * Purpose: Add loyalty points to a customer account.
 * Boundary: signed-in staff. Creates the account on first earn.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { LoyaltyRejectedError } from "#modules/loyalty/errors/loyalty-rejected.error";
import type { EarnLoyaltyInput } from "#modules/loyalty/schemas/earn-loyalty-input.schema";
import { LoyaltyBalanceOutput } from "#modules/loyalty/schemas/loyalty-balance-output.schema";
import type { LoyaltyAccountRecordService } from "#modules/loyalty/services/loyalty-account-record.service";

/** Earn loyalty points. */
export class EarnLoyaltyAction extends Action({
  key: "loyalty.earn",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(private readonly accounts: LoyaltyAccountRecordService) {
    super();
  }

  /** Documents the EarnLoyaltyAction handle declaration in this file. */
  async handle(input: EarnLoyaltyInput, ctx: ActionContext): Promise<LoyaltyBalanceOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw LoyaltyRejectedError.create();
    let account = await this.accounts.byCustomer(input.customerId);
    if (!account) {
      account = await this.accounts.insert({ customerId: input.customerId, points: 0 });
    }
    const points = account.points + input.points;
    if (!Number.isSafeInteger(points)) throw LoyaltyRejectedError.create();
    await this.accounts.update({ id: account.id }, { points });
    return LoyaltyBalanceOutput.create({ accountId: account.id, points });
  }
}
