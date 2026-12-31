/**
 * Stackra file contract:
 * Purpose: Record a sale.completed delivery after a live installation check.
 * Boundary: revoked installations are refused. The event id is stored once.
 * Runtime: node
 * Governing contract: ADR 0294
 */
import { Action, type ActionContext, Idempotency } from "@stackra/actions";
import { ActorKind } from "@stackra/contracts";
import { DeliveryRejectedError } from "#modules/deliveries/errors/delivery-rejected.error";
import type { RecordDeliveryInput } from "#modules/deliveries/schemas/record-delivery-input.schema";
import { RecordDeliveryOutput } from "#modules/deliveries/schemas/record-delivery-output.schema";
import type { WebhookDeliveryRecordService } from "#modules/deliveries/services/webhook-delivery-record.service";
import type { InstallationRecordService } from "#modules/installations/services/installation-record.service";
import { splitScopes } from "#modules/marketplace/functions/split-scopes.function";
import type { SubscriptionService } from "#modules/subscriptions/services/subscription.service";

/** Record one delivery. */
export class RecordDeliveryAction extends Action({
  key: "delivery.record",
  actors: [ActorKind.User],
  idempotency: Idempotency.Required,
}) {
  constructor(
    private readonly deliveries: WebhookDeliveryRecordService,
    private readonly installations: InstallationRecordService,
    private readonly subscriptions: SubscriptionService,
  ) {
    super();
  }

  /** Documents the RecordDeliveryAction handle declaration in this file. */
  async handle(input: RecordDeliveryInput, ctx: ActionContext): Promise<RecordDeliveryOutput> {
    if (ctx.actor.kind !== ActorKind.User) throw DeliveryRejectedError.create();
    const existing = await this.deliveries.byEventId(input.eventId);
    if (existing) {
      return RecordDeliveryOutput.create({
        deliveryId: existing.id,
        eventId: existing.eventId,
        state: existing.state,
      });
    }
    const installation = await this.installations.findOne({
      id: input.installationId as `ins_${string}`,
    });
    if (
      !installation ||
      installation.storeId !== input.storeId ||
      !this.subscriptions.deliver(
        input.eventName === "inventory.changed" || input.eventName === "refund.posted"
          ? input.eventName
          : "sale.completed",
        [input.eventName],
        splitScopes(installation.scopes),
        installation.state === "active",
      )
    ) {
      throw DeliveryRejectedError.create();
    }
    const delivery = await this.deliveries.insert({
      eventId: input.eventId,
      installationId: input.installationId,
      storeId: input.storeId,
      eventName: input.eventName,
      attempts: 0,
      state: "pending",
    });
    return RecordDeliveryOutput.create({
      deliveryId: delivery.id,
      eventId: delivery.eventId,
      state: delivery.state,
    });
  }
}
