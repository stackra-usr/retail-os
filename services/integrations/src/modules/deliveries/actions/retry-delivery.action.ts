/**
 * Stackra file contract:
 * Purpose: Retry a delivery with the same event id after a live revocation check.
 * Boundary: a revoked installation cancels the retry.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { DeliveryRejectedError } from "#modules/deliveries/errors/delivery-rejected.error";
import type { RetryDeliveryInput } from "#modules/deliveries/schemas/retry-delivery-input.schema";
import { RecordDeliveryOutput } from "#modules/deliveries/schemas/record-delivery-output.schema";
import type { DeliveryService } from "#modules/deliveries/services/delivery.service";
import type { WebhookDeliveryRecordService } from "#modules/deliveries/services/webhook-delivery-record.service";
import type { InstallationRecordService } from "#modules/installations/services/installation-record.service";

/** Retry one delivery. */
export class RetryDeliveryAction extends Action({
  key: "delivery.retry",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly deliveries: WebhookDeliveryRecordService,
    private readonly installations: InstallationRecordService,
    private readonly rules: DeliveryService,
  ) {
    super();
  }

  /** Documents the RetryDeliveryAction handle declaration in this file. */
  async handle(input: RetryDeliveryInput, ctx: ActionContext): Promise<RecordDeliveryOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw DeliveryRejectedError.create();
    const delivery = await this.deliveries.byEventId(input.eventId);
    if (!delivery) throw DeliveryRejectedError.create();
    const installation = await this.installations.findOne({
      id: delivery.installationId as `ins_${string}`,
    });
    if (!installation || installation.state !== "active") {
      await this.deliveries.update({ id: delivery.id }, { state: "cancelled" });
      return RecordDeliveryOutput.create({
        deliveryId: delivery.id,
        eventId: delivery.eventId,
        state: "cancelled",
      });
    }
    const attempts = delivery.attempts + 1;
    const outcome = this.rules.outcome(input.status, attempts, 3);
    const state = outcome === "disable" ? "cancelled" : outcome;
    await this.deliveries.update({ id: delivery.id }, { attempts, state });
    return RecordDeliveryOutput.create({
      deliveryId: delivery.id,
      eventId: delivery.eventId,
      state,
    });
  }
}
