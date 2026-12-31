/**
 * Stackra file contract:
 * Purpose: Persist one outbound webhook delivery and its retry state.
 * Boundary: tenant-owned delivery. Event ids only. A retry reuses the same event id.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One webhook delivery. */
@Index(["eventId"], { unique: true })
@Index(["installationId", "state"])
export class WebhookDelivery extends Model.with(HasPublicId("dlv"), BelongsToTenant, Timestamps) {
  /** Documents the WebhookDelivery attempts declaration in this file. */
  @Int({ min: 0 })
  attempts = 0;

  /** Stable event id reused on retry. */
  @Str({ max: 80 })
  eventId!: string;

  /** Documents the WebhookDelivery eventName declaration in this file. */
  @Str({ max: 64 })
  eventName = "sale.completed";

  /** Installation that receives the event. */
  installationId!: string;

  /** Store of the committed sale. */
  storeId!: string;

  /** `pending`, `delivered`, `retry`, `dead_letter`, `cancelled` or `failed`. */
  state = "pending";
}
