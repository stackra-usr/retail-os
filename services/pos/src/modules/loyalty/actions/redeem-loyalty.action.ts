/**
 * Stackra file contract:
 * Purpose: Redeem loyalty points from a customer through @stackra/loyalty-kit LoyaltyLedger.
 * Boundary: signed-in staff. Atomic floor-0 debit on the kit ledger prevents overdraft.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { memberId } from "@stackra/loyalty-kit";
import { DebitOutcome, EntryKind, type LoyaltyLedger } from "@stackra/loyalty-kit/contracts";
import { LoyaltyRejectedError } from "#modules/loyalty/errors/loyalty-rejected.error";
import type { RedeemLoyaltyInput } from "#modules/loyalty/schemas/redeem-loyalty-input.schema";
import { LoyaltyBalanceOutput } from "#modules/loyalty/schemas/loyalty-balance-output.schema";

/** Redeem loyalty points through @stackra/loyalty-kit's LoyaltyLedger port. */
export class RedeemLoyaltyAction extends Action({
  key: "loyalty.redeem",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(private readonly ledger: LoyaltyLedger) {
    super();
  }

  /** Perform a covered atomic debit on LoyaltyLedger and return the remaining balance. */
  async handle(input: RedeemLoyaltyInput, ctx: ActionContext): Promise<LoyaltyBalanceOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw LoyaltyRejectedError.create();
    if (!Number.isSafeInteger(input.points) || input.points < 1) {
      throw LoyaltyRejectedError.create();
    }
    const member = memberId(input.customerId);
    const outcome = await this.ledger.debit({
      memberId: member,
      points: -input.points,
      kind: EntryKind.Redeem,
      reference: `redeem:${ctx.idempotencyKey ?? crypto.randomUUID()}`,
      at: new Date(),
    });
    if (outcome === DebitOutcome.Uncovered) {
      throw LoyaltyRejectedError.create();
    }
    const points = await this.ledger.balance(member);
    return LoyaltyBalanceOutput.create({ accountId: input.customerId, points });
  }
}
