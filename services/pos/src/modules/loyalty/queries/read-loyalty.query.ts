/**
 * Stackra file contract:
 * Purpose: Read a customer's loyalty point balance from @stackra/loyalty-kit LoyaltyLedger.
 * Boundary: signed-in staff. Missing accounts report zero.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Query, type QueryContext } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { memberId } from "@stackra/loyalty-kit";
import type { LoyaltyLedger } from "@stackra/loyalty-kit/contracts";
import { LoyaltyRejectedError } from "#modules/loyalty/errors/loyalty-rejected.error";
import { LoyaltyBalanceOutput } from "#modules/loyalty/schemas/loyalty-balance-output.schema";
import type { ReadLoyaltyInput } from "#modules/loyalty/schemas/read-loyalty-input.schema";

/** Authenticated loyalty balance backed by @stackra/loyalty-kit. */
export class ReadLoyaltyQuery extends Query({
  key: "loyalty.read",
  actors: [ActorKind.User],
}) {
  constructor(private readonly ledger: LoyaltyLedger) {
    super();
  }

  /** Return the customer's current point balance from LoyaltyLedger. */
  async handle(input: ReadLoyaltyInput, ctx: QueryContext): Promise<LoyaltyBalanceOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw LoyaltyRejectedError.create();
    const points = await this.ledger.balance(memberId(input.customerId));
    return LoyaltyBalanceOutput.create({
      accountId: points > 0 ? input.customerId : "",
      points,
    });
  }
}
