/**
 * Stackra file contract:
 * Purpose: Read and write event subscriptions.
 * Boundary: persistence only.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { CrudService } from "@stackra/database";
import type { EventSubscription } from "#modules/subscriptions/models/event-subscription.model";

/** Event subscription rows of the running tenant. */
export class EventSubscriptionRecordService extends CrudService<EventSubscription> {}
