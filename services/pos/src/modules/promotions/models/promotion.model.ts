/**
 * Stackra file contract:
 * Purpose: Persist a time-bounded promotion and its fixed discount.
 * Boundary: tenant-owned promotion. Window is half-open.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int, Str } from "@stackra/validation";

/** Documents the Promotion declaration in this file. */
@Index(["code"], { unique: true })
export class Promotion extends Model.with(HasPublicId("prm"), BelongsToTenant, Timestamps) {
  /** Documents the Promotion code declaration in this file. */
  @Str({ max: 32 })
  code!: string;

  /** Documents the Promotion name declaration in this file. */
  @Str({ max: 120 })
  name!: string;

  /** Fixed discount in minor units. */
  @Int({ min: 0 })
  discountMinor = 0;

  /** Inclusive start, epoch milliseconds. */
  @Int({ min: 0 })
  startsAt = 0;

  /** Exclusive end, epoch milliseconds. */
  @Int({ min: 0 })
  endsAt = 0;

  /** Whether the promotion may apply. */
  active = true;
}
