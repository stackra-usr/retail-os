/**
 * Stackra file contract:
 * Purpose: Persist an external payment attempt before contacting a provider.
 * Boundary: no card data. Unknown or pending attempts block another charge.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { PaymentUnresolvedError } from "#modules/payments/errors/payment-unresolved.error";
import type { RecordPaymentAttemptInput } from "#modules/payments/schemas/record-payment-attempt-input.schema";
import { RecordPaymentAttemptOutput } from "#modules/payments/schemas/record-payment-attempt-output.schema";
import type { PaymentAttemptRecordService } from "#modules/payments/services/payment-attempt-record.service";
import type { PaymentService } from "#modules/payments/services/payment.service";

/** Record one payment attempt. */
export class RecordPaymentAttemptAction extends Action({
  key: "payment.record",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly attempts: PaymentAttemptRecordService,
    private readonly payments: PaymentService,
  ) {
    super();
  }

  /** Documents the RecordPaymentAttemptAction handle declaration in this file. */
  async handle(
    input: RecordPaymentAttemptInput,
    ctx: ActionContext,
  ): Promise<RecordPaymentAttemptOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw PaymentUnresolvedError.create();
    if (input.saleId) {
      const latest = await this.attempts.latestForSale(input.saleId);
      if (latest) {
        const state =
          latest.state === "pending" ||
          latest.state === "unknown" ||
          latest.state === "captured" ||
          latest.state === "declined"
            ? latest.state
            : "unknown";
        if (this.payments.next(state) === "reconcile") throw PaymentUnresolvedError.create();
      }
    }
    const existing = await this.attempts.byProviderAttempt(input.providerAttemptId);
    if (existing) {
      return RecordPaymentAttemptOutput.create({ attemptId: existing.id, state: existing.state });
    }
    const attempt = await this.attempts.insert({
      providerAttemptId: input.providerAttemptId,
      amountMinor: input.amountMinor,
      saleId: input.saleId,
      state: "pending",
    });
    return RecordPaymentAttemptOutput.create({ attemptId: attempt.id, state: attempt.state });
  }
}
