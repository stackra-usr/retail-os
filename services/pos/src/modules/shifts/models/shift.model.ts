/**
 * Stackra file contract:
 * Purpose: Persist a cashier shift and drawer float.
 * Boundary: tenant-owned shift. One open shift per device.
 * Runtime: node
 * Governing contract: ADR 0239, ADR 0294
 */
import type { PublicId } from "@stackra/contracts";
import { HasPublicId, Index, Model, Timestamps } from "@stackra/model";
import { BelongsToTenant } from "@stackra/tenancy/node";
import { Int } from "@stackra/validation";

/** One till shift. */
@Index(["deviceId", "state"])
@Index(["storeId", "state"])
export class Shift extends Model.with(HasPublicId("shf"), BelongsToTenant, Timestamps) {
  /** Opening float in minor units. */
  @Int({ min: 0 })
  floatMinor = 0;

  /** Expected drawer total in minor units. */
  @Int({ min: 0 })
  expectedMinor = 0;

  /** Counted drawer total at close, if counted. */
  @Int({ min: 0 })
  countedMinor: number | null = null;

  /** Store of the shift. */
  storeId!: PublicId<"sto">;

  /** Device working the shift. */
  deviceId!: PublicId<"dev">;

  /** Cashier who opened the shift. */
  cashierUserId!: PublicId<"usr">;

  /** `open`, `closing`, `review` or `closed`. */
  state = "open";
}
