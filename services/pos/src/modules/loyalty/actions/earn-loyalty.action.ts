/**
 * Stackra file contract:
 * Purpose: Credit loyalty points to a customer through @stackra/loyalty-kit LoyaltyLedger.
 * Boundary: signed-in staff. Appends an idempotent earn entry on the kit ledger.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { memberId } from "@stackra/loyalty-kit";
import { EntryKind, type LoyaltyLedger } from "@stackra/loyalty-kit/contracts";
import { LoyaltyRejectedError } from "#modules/loyalty/errors/loyalty-rejected.error";
import type { EarnLoyaltyInput } from "#modules/loyalty/schemas/earn-loyalty-input.schema";
import { LoyaltyBalanceOutput } from "#modules/loyalty/schemas/loyalty-balance-output.schema";

/** Earn loyalty points through @stackra/loyalty-kit's LoyaltyLedger port. */
export class EarnLoyaltyAction extends Action({
  key: "loyalty.earn",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(private readonly ledger: LoyaltyLedger) {
    super();
  }

  /** Append an earn entry to LoyaltyLedger and return the updated balance. */
  async handle(input: EarnLoyaltyInput, ctx: ActionContext): Promise<LoyaltyBalanceOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw LoyaltyRejectedError.create();
    if (!Number.isSafeInteger(input.points) || input.points < 1) {
      throw LoyaltyRejectedError.create();
    }
    const member = memberId(input.customerId);
    const reference = `earn:${ctx.idempotencyKey ?? crypto.randomUUID()}`;
    await this.ledger.append({
      memberId: member,
      points: input.points,
      kind: EntryKind.Earn,
      reference,
      at: new Date(),
    });
    const points = await this.ledger.balance(member);
    return LoyaltyBalanceOutput.create({ accountId: input.customerId, points });
  }
}
