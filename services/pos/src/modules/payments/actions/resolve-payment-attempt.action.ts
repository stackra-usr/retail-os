/**
 * Stackra file contract:
 * Purpose: Resolve a persisted payment attempt after the provider outcome is known.
 * Boundary: no card data. Unknown stays unresolved until captured or declined.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { PaymentUnresolvedError } from "#modules/payments/errors/payment-unresolved.error";
import type { ResolvePaymentAttemptInput } from "#modules/payments/schemas/resolve-payment-attempt-input.schema";
import { ResolvePaymentAttemptOutput } from "#modules/payments/schemas/resolve-payment-attempt-output.schema";
import type { PaymentAttemptRecordService } from "#modules/payments/services/payment-attempt-record.service";

/** Resolve one payment attempt. */
export class ResolvePaymentAttemptAction extends Action({
  key: "payment.resolve",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(private readonly attempts: PaymentAttemptRecordService) {
    super();
  }

  /** Documents the ResolvePaymentAttemptAction handle declaration in this file. */
  async handle(
    input: ResolvePaymentAttemptInput,
    ctx: ActionContext,
  ): Promise<ResolvePaymentAttemptOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw PaymentUnresolvedError.create();
    if (input.state !== "unknown" && input.state !== "captured" && input.state !== "declined") {
      throw PaymentUnresolvedError.create();
    }
    const attempt = await this.attempts.lock({ id: input.attemptId });
    if (attempt.state === "captured" || attempt.state === "declined") {
      return ResolvePaymentAttemptOutput.create({ attemptId: attempt.id, state: attempt.state });
    }
    await this.attempts.update({ id: attempt.id }, { state: input.state });
    return ResolvePaymentAttemptOutput.create({ attemptId: attempt.id, state: input.state });
  }
}
