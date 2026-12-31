/**
 * Stackra file contract:
 * Purpose: Persist event subscriptions for one installation.
 * Boundary: tenant-owned subscription. Delivery still checks live grants.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Str } from "@stackra/validation";

/** One event subscription. */
@Index(["installationId", "eventName"], { unique: true })
export class EventSubscription extends Model.with(HasPublicId("sub"), BelongsToTenant, Timestamps) {
  /** Documents the EventSubscription eventName declaration in this file. */
  @Str({ max: 64 })
  eventName!: string;

  /** Installation that receives the event. */
  installationId!: PublicId<"ins">;

  /** Whether the subscription is active. */
  active = true;
}
