/**
 * Stackra file contract:
 * Purpose: Read a customer's loyalty point balance.
 * Boundary: signed-in staff. Missing accounts report zero.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { LoyaltyRejectedError } from "#modules/loyalty/errors/loyalty-rejected.error";
import { LoyaltyBalanceOutput } from "#modules/loyalty/schemas/loyalty-balance-output.schema";
import type { ReadLoyaltyInput } from "#modules/loyalty/schemas/read-loyalty-input.schema";
import type { LoyaltyAccountRecordService } from "#modules/loyalty/services/loyalty-account-record.service";

/** Authenticated loyalty balance. */
export class ReadLoyaltyQuery extends Query({
  key: "loyalty.read",
  actors: [ActorKind.User],
}) {
  constructor(private readonly accounts: LoyaltyAccountRecordService) {
    super();
  }

  /** Documents the ReadLoyaltyQuery handle declaration in this file. */
  async handle(input: ReadLoyaltyInput, ctx: QueryContext): Promise<LoyaltyBalanceOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw LoyaltyRejectedError.create();
    const account = await this.accounts.byCustomer(input.customerId);
    return LoyaltyBalanceOutput.create({
      accountId: account?.id ?? "",
      points: account?.points ?? 0,
    });
  }
}
