/**
 * Stackra file contract:
 * Purpose: Persist an external payment attempt before contacting a provider.
 * Boundary: tenant-owned attempt. Unknown outcomes must be resolved before another charge. No card data.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** One external payment attempt. */
@Index(["saleId", "state"])
export class PaymentAttempt extends Model.with(HasPublicId("pat"), BelongsToTenant, Timestamps) {
  /** Provider attempt id, assigned before the provider call. */
  @Str({ max: 80 })
  providerAttemptId!: string;

  /** Amount in minor units. */
  @Int({ min: 0 })
  amountMinor!: number;

  /** Related sale, if known. */
  saleId = "";

  /** `pending`, `unknown`, `captured` or `declined`. */
  state = "pending";
}
